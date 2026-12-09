"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { DEMO_TEXT_PRESETS } from "@/lib/presets";
import type { SpeechEngine, SpeechScope, SpeechSpeed } from "@/lib/types";
import { cn } from "@/lib/cn";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

export interface SpeechController {
  supported: boolean;
  loading: boolean;
  speaking: boolean;
  paused: boolean;
  rate: SpeechSpeed;
  engine: SpeechEngine;
  activeSentenceIndex: number | null;
  activeSentenceText: string | null;
  totalSentences: number;
  setRate: (rate: SpeechSpeed) => void;
  speak: (text: string, lang?: string) => void;
  togglePause: () => void;
  stop: () => void;
}

export interface SpeechReaderProps {
  text?: string;
  activeCardText?: string | null;
  speech: SpeechController;
}

const SPEED_OPTIONS: SpeechSpeed[] = [0.8, 1.0, 1.25];

/**
 * Monochrome hybrid Text-to-Speech player supporting ElevenLabs Neural Voice
 * with automatic cached playback and smart System Voice fallback.
 */
export function SpeechReader({
  text = DEMO_TEXT_PRESETS[0].text,
  activeCardText = null,
  speech,
}: SpeechReaderProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    supported,
    loading,
    speaking,
    paused,
    rate,
    engine,
    activeSentenceIndex,
    activeSentenceText,
    totalSentences,
    setRate,
    speak,
    togglePause,
    stop,
  } = speech;

  const [scope, setScope] = useState<SpeechScope>("all");

  const effectiveScope: SpeechScope = activeCardText ? scope : "all";
  const targetText =
    effectiveScope === "card" && activeCardText ? activeCardText : text;

  const handlePlay = () => {
    if (speaking && paused) {
      togglePause();
      return;
    }
    speak(targetText);
  };

  const engineLabel =
    engine === "elevenlabs"
      ? "ElevenLabs Neural Voice"
      : engine === "system"
        ? "System Voice"
        : "Neural + System TTS";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Text-to-Speech</CardTitle>
            <CardDescription>
              Natural narration with in-memory cache and sentence highlighting
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em]",
                engine === "elevenlabs"
                  ? "border-white bg-white text-black"
                  : "border-[#262626] bg-black text-[#A3A3A3]"
              )}
            >
              {engineLabel}
            </span>

            {speaking && totalSentences > 0 && activeSentenceIndex !== null && (
              <span className="rounded-full border border-[#262626] bg-black px-2.5 py-1 font-mono text-[11px] tabular-nums text-white">
                {activeSentenceIndex + 1}/{totalSentences}
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <div className="flex flex-col gap-4">
        {activeCardText && (
          <div
            role="group"
            aria-label="Speech narration scope"
            className="grid grid-cols-2 gap-1 rounded-xl border border-[#262626] bg-black p-1"
          >
            <button
              type="button"
              aria-pressed={effectiveScope === "card"}
              onClick={() => setScope("card")}
              className={cn(
                "rounded-lg px-3 py-1.5 min-h-9 text-xs font-medium transition-colors cursor-pointer",
                effectiveScope === "card"
                  ? "bg-white text-black"
                  : "text-[#A3A3A3] hover:text-white"
              )}
            >
              Active Card
            </button>
            <button
              type="button"
              aria-pressed={effectiveScope === "all"}
              onClick={() => setScope("all")}
              className={cn(
                "rounded-lg px-3 py-1.5 min-h-9 text-xs font-medium transition-colors cursor-pointer",
                effectiveScope === "all"
                  ? "bg-white text-black"
                  : "text-[#A3A3A3] hover:text-white"
              )}
            >
              Full Text
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#A3A3A3]">
            Playback Speed
          </span>
          <div
            role="group"
            aria-label="Speech playback speed"
            className="grid grid-cols-3 gap-1.5"
          >
            {SPEED_OPTIONS.map((speed) => {
              const active = rate === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  disabled={!supported}
                  aria-pressed={active}
                  onClick={() => setRate(speed)}
                  className={cn(
                    "rounded-xl border px-3 py-2 min-h-10 font-mono text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-white bg-white text-black"
                      : "border-[#262626] bg-black text-[#A3A3A3] hover:border-[#404040] hover:text-white",
                    "disabled:opacity-40 disabled:cursor-not-allowed"
                  )}
                >
                  {speed.toFixed(speed === 1.25 ? 2 : 1)}x
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={!supported || !targetText.trim() || loading}
            aria-busy={loading}
            leadingIcon={<Play className="h-3.5 w-3.5" />}
            onClick={handlePlay}
          >
            {loading
              ? "Preparing…"
              : speaking && paused
                ? "Resume"
                : speaking
                  ? "Restart"
                  : "Play"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!supported || !speaking}
            leadingIcon={<Pause className="h-3.5 w-3.5" />}
            onClick={togglePause}
          >
            {paused ? "Paused" : "Pause"}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={!supported || (!speaking && !loading)}
            leadingIcon={<Square className="h-3.5 w-3.5" />}
            onClick={stop}
          >
            Stop
          </Button>
        </div>

        <div
          aria-live="polite"
          aria-busy={loading}
          className="rounded-xl border border-[#1F1F1F] bg-black px-3.5 py-2.5"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <Volume2
                className="h-3.5 w-3.5 text-[#A3A3A3]"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">
                {loading
                  ? "Synthesizing neural audio"
                  : speaking
                    ? paused
                      ? "Paused"
                      : "Speaking"
                    : "Ready to narrate"}
              </span>
            </div>

            {loading && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-1.5 w-8 rounded-full bg-white/75",
                  !prefersReducedMotion && "animate-pulse"
                )}
              />
            )}
          </div>

          <p className="text-xs leading-relaxed text-white">
            {loading
              ? "Fetching neural audio stream (automatically falls back to System Voice if offline)…"
              : (activeSentenceText ??
                "Press Play to hear natural narration with synchronized sentence highlighting.")}
          </p>
        </div>

        {!supported && (
          <p className="text-xs text-[#A3A3A3]">
            Audio playback and Web Speech API are not supported in this browser.
          </p>
        )}
      </div>
    </Card>
  );
}
