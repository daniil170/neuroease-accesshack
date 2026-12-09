import type { ReactNode } from "react";
import type { BionicIntensity, BionicToken } from "./types";

const WORD_CHAR_PATTERN = /^[\p{L}\p{N}]+$/u;

/**
 * Computes the bold fixation prefix length for a single word based on intensity.
 * - light: ~38-40% of characters
 * - strong: ~50% of characters
 */
export function getFixationLength(
  word: string,
  intensity: BionicIntensity
): number {
  if (intensity === "off") return 0;

  const length = Array.from(word).length;
  if (length <= 1) return length;
  if (length <= 3) return intensity === "strong" ? Math.min(2, length) : 1;

  const ratio = intensity === "strong" ? 0.5 : 0.4;
  return Math.max(1, Math.min(length - 1, Math.ceil(length * ratio)));
}

/**
 * Splits text into Bionic tokens while preserving whitespace and punctuation.
 */
export function tokenizeBionicText(
  text: string,
  intensity: BionicIntensity = "light"
): BionicToken[] {
  if (intensity === "off") {
    return [{ id: "plain-0", lead: text, tail: "", isWord: false }];
  }

  const segments = text.split(/(\s+|[^\p{L}\p{N}\s]+)/u).filter(Boolean);

  return segments.map((segment, index) => {
    if (!WORD_CHAR_PATTERN.test(segment)) {
      return {
        id: `sep-${index}`,
        lead: segment,
        tail: "",
        isWord: false,
      };
    }

    const chars = Array.from(segment);
    const splitIndex = getFixationLength(segment, intensity);

    return {
      id: `word-${index}`,
      lead: chars.slice(0, splitIndex).join(""),
      tail: chars.slice(splitIndex).join(""),
      isWord: true,
    };
  });
}

/**
 * Pure Bionic Reading renderer: renders the leading 40-50% of each word in bold primary ink
 * and keeps the remaining characters gently muted for smoother saccadic fixation.
 */
export function renderBionicText(
  text: string,
  intensity: BionicIntensity
): ReactNode {
  if (intensity === "off") {
    return text;
  }

  const tokens = tokenizeBionicText(text, intensity);

  return tokens.map((token) =>
    token.isWord ? (
      <span key={token.id}>
        <strong
          className="font-bold"
          style={{ color: "var(--reader-fg)", fontWeight: 700 }}
        >
          {token.lead}
        </strong>
        <span style={{ color: "var(--reader-tail)" }}>{token.tail}</span>
      </span>
    ) : (
      <span key={token.id}>{token.lead}</span>
    )
  );
}
