"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NoiseMode } from "@/lib/types";

const BAR_COUNT = 14;
const IDLE_BARS = Array.from({ length: BAR_COUNT }, () => 0.12);

const WORKLET_SOURCE = `
class NeuroEaseNoiseProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.mode = 'brown';
    this.lastOut = 0;
    this.b0 = 0;
    this.b1 = 0;
    this.b2 = 0;
    this.b3 = 0;
    this.b4 = 0;
    this.b5 = 0;
    this.b6 = 0;

    this.port.onmessage = (event) => {
      if (event.data && (event.data.mode === 'brown' || event.data.mode === 'pink')) {
        this.mode = event.data.mode;
      }
    };
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;
    const channel = output[0];

    if (this.mode === 'brown') {
      for (let i = 0; i < channel.length; i += 1) {
        const white = Math.random() * 2 - 1;
        this.lastOut = (this.lastOut + 0.02 * white) / 1.02;
        channel[i] = Math.max(-1, Math.min(1, this.lastOut * 3.1));
      }
    } else {
      for (let i = 0; i < channel.length; i += 1) {
        const white = Math.random() * 2 - 1;
        this.b0 = 0.99886 * this.b0 + white * 0.0555179;
        this.b1 = 0.99332 * this.b1 + white * 0.0750759;
        this.b2 = 0.96900 * this.b2 + white * 0.1538520;
        this.b3 = 0.86650 * this.b3 + white * 0.3104856;
        this.b4 = 0.55000 * this.b4 + white * 0.5329522;
        this.b5 = -0.7616 * this.b5 - white * 0.0168980;
        const pink = this.b0 + this.b1 + this.b2 + this.b3 + this.b4 + this.b5 + this.b6 + white * 0.5362;
        this.b6 = white * 0.115926;
        channel[i] = Math.max(-1, Math.min(1, pink * 0.11));
      }
    }

    for (let ch = 1; ch < output.length; ch += 1) {
      output[ch].set(channel);
    }

    return true;
  }
}

registerProcessor('neuroease-noise-processor', NeuroEaseNoiseProcessor);
`;

/**
 * Real-time Web Audio API Brown/Pink noise synthesizer using AudioWorklet
 * (with ScriptProcessorNode fallback) and live waveform visualization data.
 */
export function useAudioNoise() {
  const [mode, setModeState] = useState<NoiseMode>("off");
  const [volume, setVolumeState] = useState(0.28);
  const [waveformBars, setWaveformBars] = useState<number[]>(IDLE_BARS);

  const contextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const workletLoadedRef = useRef(false);
  const activeModeRef = useRef<NoiseMode>("off");
  const mountedRef = useRef(true);

  const stopVisualizer = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mountedRef.current) {
      setWaveformBars(IDLE_BARS);
    }
  }, []);

  const teardownNodes = useCallback(() => {
    stopVisualizer();

    if (workletNodeRef.current) {
      workletNodeRef.current.port.onmessage = null;
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (scriptNodeRef.current) {
      scriptNodeRef.current.onaudioprocess = null;
      scriptNodeRef.current.disconnect();
      scriptNodeRef.current = null;
    }
  }, [stopVisualizer]);

  const startVisualizer = useCallback(() => {
    stopVisualizer();
    const analyser = analyserRef.current;
    if (!analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    let lastTick = 0;

    const tick = (now: number) => {
      if (!mountedRef.current || activeModeRef.current === "off") return;

      if (now - lastTick >= 65) {
        lastTick = now;
        analyser.getByteTimeDomainData(dataArray);

        const nextBars: number[] = [];
        const step = Math.max(1, Math.floor(bufferLength / BAR_COUNT));

        for (let i = 0; i < BAR_COUNT; i += 1) {
          const sample = dataArray[Math.min(bufferLength - 1, i * step)] ?? 128;
          const deviation = Math.abs(sample - 128) / 128;
          const normalized = Math.min(1, Math.max(0.14, deviation * 3.4));
          nextBars.push(normalized);
        }

        setWaveformBars(nextBars);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [stopVisualizer]);

  const ensureGraph = useCallback(async () => {
    if (typeof window === "undefined") return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return null;

    if (!contextRef.current || contextRef.current.state === "closed") {
      contextRef.current = new AudioCtx();
      workletLoadedRef.current = false;
    }

    const ctx = contextRef.current;
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    if (!gainNodeRef.current) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gainNodeRef.current = gain;
    }

    if (!analyserRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      analyserRef.current = analyser;
    }

    const gain = gainNodeRef.current;
    const analyser = analyserRef.current;
    gain.disconnect();
    analyser.disconnect();
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    return { ctx, gain };
  }, [volume]);

  const attachScriptFallback = useCallback(
    (ctx: AudioContext, gain: GainNode) => {
      const scriptNode = ctx.createScriptProcessor(2048, 0, 1);
      let lastOut = 0;
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;

      scriptNode.onaudioprocess = (event) => {
        const output = event.outputBuffer.getChannelData(0);
        const currentMode = activeModeRef.current;

        if (currentMode === "off") {
          output.fill(0);
          return;
        }

        if (currentMode === "brown") {
          for (let i = 0; i < output.length; i += 1) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.02 * white) / 1.02;
            output[i] = Math.max(-1, Math.min(1, lastOut * 3.1));
          }
          return;
        }

        for (let i = 0; i < output.length; i += 1) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
          b6 = white * 0.115926;
          output[i] = Math.max(-1, Math.min(1, pink * 0.11));
        }
      };

      scriptNode.connect(gain);
      scriptNodeRef.current = scriptNode;
    },
    []
  );

  const setMode = useCallback(
    async (nextMode: NoiseMode) => {
      activeModeRef.current = nextMode;
      setModeState(nextMode);

      if (nextMode === "off") {
        teardownNodes();
        if (contextRef.current && contextRef.current.state === "running") {
          await contextRef.current.suspend();
        }
        return;
      }

      const isAborted = () =>
        !mountedRef.current || activeModeRef.current === "off";

      const graph = await ensureGraph();
      if (!graph || isAborted()) return;

      const { ctx, gain } = graph;

      if (workletNodeRef.current) {
        workletNodeRef.current.port.postMessage({ mode: nextMode });
        startVisualizer();
        return;
      }

      if (scriptNodeRef.current) {
        startVisualizer();
        return;
      }

      if ("audioWorklet" in ctx) {
        try {
          if (!workletLoadedRef.current) {
            const blob = new Blob([WORKLET_SOURCE], {
              type: "application/javascript",
            });
            const url = URL.createObjectURL(blob);
            try {
              await ctx.audioWorklet.addModule(url);
              workletLoadedRef.current = true;
            } finally {
              URL.revokeObjectURL(url);
            }
          }

          if (isAborted()) return;

          const workletNode = new AudioWorkletNode(
            ctx,
            "neuroease-noise-processor"
          );
          workletNode.port.postMessage({ mode: activeModeRef.current });
          workletNode.connect(gain);
          workletNodeRef.current = workletNode;
          startVisualizer();
          return;
        } catch {
          // Fall back cleanly to ScriptProcessorNode when AudioWorklet fails
        }
      }

      if (isAborted()) return;
      attachScriptFallback(ctx, gain);
      startVisualizer();
    },
    [attachScriptFallback, ensureGraph, startVisualizer, teardownNodes]
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolumeState(clamped);
    if (gainNodeRef.current && contextRef.current) {
      gainNodeRef.current.gain.setTargetAtTime(
        clamped,
        contextRef.current.currentTime,
        0.04
      );
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeModeRef.current = "off";
      teardownNodes();

      gainNodeRef.current?.disconnect();
      gainNodeRef.current = null;

      analyserRef.current?.disconnect();
      analyserRef.current = null;

      if (contextRef.current && contextRef.current.state !== "closed") {
        void contextRef.current.close();
      }
      contextRef.current = null;
    };
  }, [teardownNodes]);

  return {
    mode,
    isPlaying: mode !== "off",
    volume,
    waveformBars,
    setMode,
    setVolume,
  };
}
