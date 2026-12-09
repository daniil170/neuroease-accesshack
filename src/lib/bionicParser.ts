import type { BionicToken } from "./types";

const WORD_CHAR_PATTERN = /^[\p{L}\p{N}]+$/u;

/**
 * Computes the bold fixation prefix length for a word using Bionic Reading heuristics.
 */
export function getFixationLength(word: string, intensity: number): number {
  const length = Array.from(word).length;
  if (length <= 1) return length;
  if (length <= 3) return 1;

  const clamped = Math.min(0.7, Math.max(0.25, intensity));
  return Math.max(1, Math.min(length - 1, Math.ceil(length * clamped)));
}

/**
 * Splits a single line/paragraph into Bionic tokens while preserving whitespace and punctuation.
 */
export function tokenizeBionicText(
  text: string,
  intensity = 0.45
): BionicToken[] {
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
