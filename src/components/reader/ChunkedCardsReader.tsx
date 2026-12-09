"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { splitIntoSemanticChunks } from "@/lib/textAnalysis";
import type { SensorySettings } from "@/lib/types";
import { cn } from "@/lib/cn";
import { SpokenHighlightText } from "./SpokenHighlightText";

export interface ChunkedCardsReaderProps {
  text: string;
  settings: SensorySettings;
  activeSpokenSentence?: string | null;
  onActiveCardChange?: (cardText: string | null) => void;
  onCardTurn?: () => void;
}

const CARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Chunked Cards Mode breaking dense text into 1-2 sentence cards with
 * keyboard arrow navigation, tactile page transitions, and a top progress bar.
 */
export function ChunkedCardsReader({
  text,
  settings,
  activeSpokenSentence = null,
  onActiveCardChange,
  onCardTurn,
}: ChunkedCardsReaderProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const chunks = useMemo(() => splitIntoSemanticChunks(text), [text]);
  const [indexState, setIndexState] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const total = chunks.length;
  const safeIndex = total === 0 ? 0 : Math.min(indexState, total - 1);
  const activeChunk = chunks[safeIndex] ?? null;
  const progressPercent = total === 0 ? 0 : ((safeIndex + 1) / total) * 100;

  useEffect(() => {
    onActiveCardChange?.(activeChunk);
  }, [activeChunk, onActiveCardChange]);

  const goPrev = useCallback(() => {
    if (safeIndex <= 0) return;
    onCardTurn?.();
    setDirection(-1);
    setIndexState(safeIndex - 1);
  }, [onCardTurn, safeIndex]);

  const goNext = useCallback(() => {
    if (safeIndex >= total - 1) return;
    onCardTurn?.();
    setDirection(1);
    setIndexState(safeIndex + 1);
  }, [onCardTurn, safeIndex, total]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName ?? "";
      if (
        tagName === "TEXTAREA" ||
        tagName === "INPUT" ||
        tagName === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  const fontClass =
    settings.fontProfile === "dyslexic"
      ? "font-dyslexic-mode"
      : settings.fontProfile === "mono"
        ? "font-mono-mode"
        : "font-sans-mode";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <span
            className="font-mono text-xs uppercase tracking-[0.12em] tabular-nums"
            style={{ color: "var(--reader-muted)" }}
          >
            {total > 0 ? `Card ${safeIndex + 1} of ${total}` : "No cards"}
          </span>

          <span
            className="font-mono text-xs tabular-nums"
            style={{ color: "var(--reader-muted)" }}
          >
            {Math.round(progressPercent)}% · ← / →
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Card reading progress"
          aria-valuemin={0}
          aria-valuemax={Math.max(1, total)}
          aria-valuenow={total === 0 ? 0 : safeIndex + 1}
          className="h-1 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--reader-border)" }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-200"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: "var(--reader-fg)",
            }}
          />
        </div>
      </div>

      <div className="relative min-h-48 flex items-center justify-center py-4">
        {total === 0 ? (
          <p className="text-sm" style={{ color: "var(--reader-muted)" }}>
            Add text above to break it into calm, single-idea cards.
          </p>
        ) : (
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.article
              key={`${safeIndex}-${chunks[safeIndex]?.slice(0, 16)}`}
              custom={direction}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -24 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.14 }
                  : { duration: 0.24, ease: CARD_EASE }
              }
              className={cn("w-full max-w-[60ch] text-pretty", fontClass)}
              style={{
                fontSize: `${settings.fontSizePx}px`,
                lineHeight: settings.lineHeight,
                letterSpacing: `${settings.letterSpacingEm}em`,
              }}
            >
              <SpokenHighlightText
                text={chunks[safeIndex] ?? ""}
                intensity={settings.bionicIntensity}
                activeSentence={activeSpokenSentence}
                theme={settings.theme}
              />
            </motion.article>
          </AnimatePresence>
        )}
      </div>

      {total > 0 && (
        <div
          className="flex items-center justify-between gap-3 pt-4 border-t"
          style={{ borderColor: "var(--reader-border)" }}
        >
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={goPrev}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 min-h-11 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            {chunks.slice(0, 12).map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 rounded-full transition-all duration-150"
                style={{
                  width: idx === safeIndex ? "18px" : "6px",
                  backgroundColor:
                    idx === safeIndex
                      ? "var(--reader-fg)"
                      : "var(--reader-border)",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={safeIndex >= total - 1}
            onClick={goNext}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 min-h-11 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80 disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
            }}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
