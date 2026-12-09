"use client";

import { useId } from "react";
import { AlignLeft, Layers, ListChecks } from "lucide-react";
import type { ReaderMode, SensorySettings } from "@/lib/types";
import { cn } from "@/lib/cn";
import { ChunkedCardsReader } from "./ChunkedCardsReader";
import { StreamReader } from "./StreamReader";
import { TaskBreakdownMode } from "./TaskBreakdownMode";

export interface ReaderViewportProps {
  text: string;
  resetToken: number;
  settings: SensorySettings;
  activeSpokenSentence?: string | null;
  onModeChange: (mode: ReaderMode) => void;
  onToggleFocusRuler: () => void;
  onActiveCardChange?: (cardText: string | null) => void;
  onCardTurn?: () => void;
}

/**
 * Isolated cognitive reading & task-breakdown surface toggling cleanly across
 * Stream Mode, Chunked Cards Mode, and Micro-Steps (Task Breakdown Mode).
 */
export function ReaderViewport({
  text,
  resetToken,
  settings,
  activeSpokenSentence = null,
  onModeChange,
  onToggleFocusRuler,
  onActiveCardChange,
  onCardTurn,
}: ReaderViewportProps) {
  const streamTabId = useId();
  const cardsTabId = useId();
  const breakdownTabId = useId();

  const activeTabId =
    settings.readerMode === "stream"
      ? streamTabId
      : settings.readerMode === "cards"
        ? cardsTabId
        : breakdownTabId;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="visually-hidden">Adaptive Reader &amp; Task Breakdown</h2>
        <div
          role="tablist"
          aria-label="Cognitive reading mode"
          className="inline-flex w-full sm:w-auto flex-wrap rounded-xl border border-[#262626] bg-[#0A0A0A] p-1 gap-1"
        >
          <button
            id={streamTabId}
            type="button"
            role="tab"
            aria-selected={settings.readerMode === "stream"}
            onClick={() => onModeChange("stream")}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 min-h-9 text-xs font-medium transition-colors duration-150 cursor-pointer",
              settings.readerMode === "stream"
                ? "border-white bg-white text-black after:absolute after:inset-x-3 after:bottom-0.5 after:border-b-2 after:border-current"
                : "border-transparent text-[#A3A3A3] hover:text-white"
            )}
          >
            <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stream Mode</span>
          </button>

          <button
            id={cardsTabId}
            type="button"
            role="tab"
            aria-selected={settings.readerMode === "cards"}
            onClick={() => onModeChange("cards")}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 min-h-9 text-xs font-medium transition-colors duration-150 cursor-pointer",
              settings.readerMode === "cards"
                ? "border-white bg-white text-black after:absolute after:inset-x-3 after:bottom-0.5 after:border-b-2 after:border-current"
                : "border-transparent text-[#A3A3A3] hover:text-white"
            )}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chunked Cards</span>
          </button>

          <button
            id={breakdownTabId}
            type="button"
            role="tab"
            aria-selected={settings.readerMode === "breakdown"}
            onClick={() => onModeChange("breakdown")}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 min-h-9 text-xs font-medium transition-colors duration-150 cursor-pointer",
              settings.readerMode === "breakdown"
                ? "border-white bg-white text-black after:absolute after:inset-x-3 after:bottom-0.5 after:border-b-2 after:border-current"
                : "border-transparent text-[#A3A3A3] hover:text-white"
            )}
          >
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Micro-Steps</span>
          </button>
        </div>
      </div>

      <section
        role="tabpanel"
        aria-labelledby={activeTabId}
        data-reader-theme={settings.theme}
        className="rounded-2xl border p-6 sm:p-8 transition-colors duration-200"
        style={{
          backgroundColor: "var(--reader-bg)",
          color: "var(--reader-fg)",
          borderColor: "var(--reader-border)",
        }}
      >
        {settings.readerMode === "stream" ? (
          <StreamReader
            text={text}
            settings={settings}
            activeSpokenSentence={activeSpokenSentence}
            onToggleFocusRuler={onToggleFocusRuler}
          />
        ) : settings.readerMode === "cards" ? (
          <ChunkedCardsReader
            key={resetToken}
            text={text}
            settings={settings}
            activeSpokenSentence={activeSpokenSentence}
            onActiveCardChange={onActiveCardChange}
            onCardTurn={onCardTurn}
          />
        ) : (
          <TaskBreakdownMode text={text} settings={settings} />
        )}
      </section>
    </div>
  );
}
