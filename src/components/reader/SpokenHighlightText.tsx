"use client";

import { useMemo } from "react";
import { splitSentences } from "@/lib/textAnalysis";
import type { BionicIntensity, ReaderSensoryTheme } from "@/lib/types";
import { cn } from "@/lib/cn";
import { BionicText } from "./BionicText";

export interface SpokenHighlightTextProps {
  text: string;
  intensity: BionicIntensity;
  activeSentence: string | null;
  theme: ReaderSensoryTheme;
}

/**
 * Renders Bionic text while highlighting the currently spoken Web Speech sentence.
 */
export function SpokenHighlightText({
  text,
  intensity,
  activeSentence,
  theme,
}: SpokenHighlightTextProps) {
  const sentences = useMemo(() => splitSentences(text), [text]);

  if (!activeSentence || sentences.length === 0) {
    return <BionicText text={text} intensity={intensity} />;
  }

  const normalizedActive = activeSentence.trim();
  const hasMatch = sentences.some((s) => s.trim() === normalizedActive);

  if (!hasMatch) {
    return <BionicText text={text} intensity={intensity} />;
  }

  const highlightClass =
    theme === "paper"
      ? "rounded bg-black/10 px-1 py-0.5 underline decoration-2 underline-offset-4"
      : "rounded bg-white/15 px-1 py-0.5 underline decoration-2 underline-offset-4";

  return (
    <>
      {sentences.map((sentence, index) => {
        const isSpoken = sentence.trim() === normalizedActive;
        return (
          <span key={`${index}-${sentence.slice(0, 12)}`}>
            {index > 0 ? " " : ""}
            {isSpoken ? (
              <mark
                className={cn(highlightClass)}
                style={{ color: "var(--reader-fg)" }}
              >
                <BionicText text={sentence} intensity={intensity} />
              </mark>
            ) : (
              <BionicText text={sentence} intensity={intensity} />
            )}
          </span>
        );
      })}
    </>
  );
}
