"use client";

import { useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useAudioNoise } from "@/hooks";
import type { NoiseMode } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Slider } from "@/components/ui";

const NOISE_MODES: Array<{ value: NoiseMode; label: string }> = [
  { value: "off", label: "Off" },
  { value: "brown", label: "Brown" },
  { value: "pink", label: "Pink" },
];

/**
 * Compact Apple Dynamic Island-inspired monochrome audio controller
 * with real-time Web Audio brown/pink noise and thin white waveform bars.
 */
export function NoiseGenerator() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { mode, isPlaying, volume, waveformBars, setMode, setVolume } =
    useAudioNoise();

  return (
    <section
      aria-labelledby="noise-generator-heading"
      className="rounded-3xl border border-[#262626] bg-[#0A0A0A] p-4 sm:p-5"
    >
      <h2 id="noise-generator-heading" className="visually-hidden">
        Background Noise Generator
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#262626] bg-black px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
              isPlaying
                ? "border-white bg-white text-black"
                : "border-[#262626] bg-[#0A0A0A] text-[#A3A3A3]"
            )}
          >
            {isPlaying ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </span>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-white">
              Audio Masking
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">
              {mode === "off"
                ? "Silent"
                : mode === "brown"
                  ? "Brown Noise"
                  : "Pink Noise"}
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="flex h-7 items-center gap-[3px] px-1"
        >
          {waveformBars.map((level, index) => {
            const heightPx = isPlaying
              ? prefersReducedMotion
                ? 10
                : Math.round(4 + level * 20)
              : 4;
            return (
              <span
                key={index}
                className="w-[1.5px] rounded-full bg-white transition-[height,opacity] duration-75"
                style={{
                  height: `${heightPx}px`,
                  opacity: isPlaying ? 0.45 + level * 0.55 : 0.2,
                }}
              />
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Background noise mode"
          className="inline-flex rounded-full border border-[#262626] bg-[#0A0A0A] p-0.5"
        >
          {NOISE_MODES.map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => void setMode(item.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 min-h-8 text-xs font-medium transition-colors duration-150 cursor-pointer",
                  active
                    ? "bg-white text-black"
                    : "text-[#A3A3A3] hover:text-white"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 px-1">
        <Slider
          label="Noise Volume"
          min={0}
          max={1}
          step={0.02}
          value={volume}
          displayValue={`${Math.round(volume * 100)}%`}
          onValueChange={setVolume}
        />
      </div>
    </section>
  );
}
