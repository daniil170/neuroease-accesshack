"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useSpeech } from "@/hooks";
import { DEMO_TEXT_PRESETS } from "@/lib/presets";
import type { SpeechScope, SpeechSpeed } from "@/lib/types";
import { cn } from "@/lib/cn";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";

export interface SpeechReaderProps {
  text?: string;
  activeCardText?: string | null;
  onActiveSentenceChange?: (sentence: string | null) => void;
}

const SPEED_OPTIONS: SpeechSpeed[] = [0.8, 1.0, 1.25];

/**
 * Monochrome Web Speech API player supporting active card or full-text narration,
 * 0.8x / 1.0x / 1.25x speeds, and live sentence highlighting.
 */
export function SpeechReader({
  text = DEMO_TEXT_PRESETS[0].text,
  activeCardText = null,
  onActiveSentenceChange,
}: SpeechReaderProps) {
  const {
    supported,
    speaking,
    paused,
    rate,
    activeSentenceIndex,
    activeSentenceText,
    totalSentences,
    setRate,
    speak,
    togglePause,
    stop,
  } = useSpeech();

  const [scope, setScope] = useState<SpeechScope>("all");

  useEffect(() => {
    onActiveSentenceChange?.(activeSentenceText);
  }, [activeSentenceText, onActiveSentenceChange]);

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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>Озвучка текста (Web Speech)</CardTitle>
            <CardDescription>
              Синтез речи по предложениям с подсветкой активной фразы
            </CardDescription>
          </div>
          {speaking && totalSentences > 0 && activeSentenceIndex !== null && (
            <span className="rounded-full border border-[#262626] bg-black px-2.5 py-1 font-mono text-[11px] tabular-nums text-white">
              {activeSentenceIndex + 1}/{totalSentences}
            </span>
          )}
        </div>
      </CardHeader>

      <div className="flex flex-col gap-4">
        {activeCardText && (
          <div
            role="group"
            aria-label="Область озвучивания"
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
              Активная карточка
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
              Весь текст
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#A3A3A3]">
            Скорость чтения
          </span>
          <div
            role="group"
            aria-label="Скорость озвучки"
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
            disabled={!supported || !targetText.trim()}
            leadingIcon={<Play className="h-3.5 w-3.5" />}
            onClick={handlePlay}
          >
            {speaking && paused ? "Продолжить" : speaking ? "Заново" : "Play"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!supported || !speaking}
            leadingIcon={<Pause className="h-3.5 w-3.5" />}
            onClick={togglePause}
          >
            {paused ? "Пауза (акт.)" : "Pause"}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={!supported || !speaking}
            leadingIcon={<Square className="h-3.5 w-3.5" />}
            onClick={stop}
          >
            Stop
          </Button>
        </div>

        <div
          aria-live="polite"
          className="rounded-xl border border-[#1F1F1F] bg-black px-3.5 py-2.5"
        >
          <div className="flex items-center gap-2 mb-1">
            <Volume2 className="h-3.5 w-3.5 text-[#A3A3A3]" aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">
              {speaking
                ? paused
                  ? "На паузе"
                  : "Сейчас озвучивается"
                : "Готово к озвучиванию"}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-white">
            {activeSentenceText ??
              "Нажмите Play, чтобы услышать текст и увидеть подсветку текущей фразы в ридере."}
          </p>
        </div>

        {!supported && (
          <p className="text-xs text-[#A3A3A3]">
            Web Speech API не поддерживается в текущем браузере.
          </p>
        )}
      </div>
    </Card>
  );
}
