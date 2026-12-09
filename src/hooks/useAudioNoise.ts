"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NoiseColor } from "@/lib/types";

function createNoiseBuffer(
  context: AudioContext,
  color: NoiseColor
): AudioBuffer {
  const bufferSize = context.sampleRate * 3;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const output = buffer.getChannelData(0);

  if (color === "brown") {
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      output[i] = Math.max(-1, Math.min(1, lastOut * 3.2));
    }
    return buffer;
  }

  // Voss-McCartney inspired Paul Kellet pink noise approximation
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < bufferSize; i += 1) {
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

  return buffer;
}

/**
 * Generates deterministic brown or pink ambient masking noise via Web Audio API.
 */
export function useAudioNoise() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [noiseColor, setNoiseColorState] = useState<NoiseColor>("brown");
  const [volume, setVolumeState] = useState(0.25);

  const contextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stop = useCallback(() => {
    try {
      sourceRef.current?.stop();
    } catch {
      // Ignore already stopped source
    }
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    setIsPlaying(false);
  }, []);

  const start = useCallback(
    async (color: NoiseColor = noiseColor) => {
      if (typeof window === "undefined") return;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!contextRef.current) {
        contextRef.current = new AudioCtx();
      }

      const ctx = contextRef.current;
      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      try {
        sourceRef.current?.stop();
      } catch {
        // Ignore if not running
      }
      sourceRef.current?.disconnect();

      const gainNode = gainRef.current ?? ctx.createGain();
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.connect(ctx.destination);
      gainRef.current = gainNode;

      const source = ctx.createBufferSource();
      source.buffer = createNoiseBuffer(ctx, color);
      source.loop = true;
      source.connect(gainNode);
      source.start();
      sourceRef.current = source;
      setIsPlaying(true);
    },
    [noiseColor, volume]
  );

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      void start(noiseColor);
    }
  }, [isPlaying, noiseColor, start, stop]);

  const setNoiseColor = useCallback(
    (nextColor: NoiseColor) => {
      setNoiseColorState(nextColor);
      if (isPlaying) {
        void start(nextColor);
      }
    },
    [isPlaying, start]
  );

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolumeState(clamped);
    if (gainRef.current && contextRef.current) {
      gainRef.current.gain.setTargetAtTime(
        clamped,
        contextRef.current.currentTime,
        0.04
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      try {
        sourceRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
      sourceRef.current?.disconnect();
      void contextRef.current?.close();
    };
  }, []);

  return {
    isPlaying,
    noiseColor,
    volume,
    start,
    stop,
    toggle,
    setNoiseColor,
    setVolume,
  };
}
