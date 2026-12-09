import type { CognitiveLoadLevel, TextMetrics } from "./types";

const ABBREVIATIONS = new Set([
  "e.g",
  "i.e",
  "etc",
  "dr",
  "mr",
  "ms",
  "prof",
  "vs",
  "fig",
  "approx",
  "т.е",
  "т.д",
  "т.п",
  "др",
  "см",
]);

/**
 * Splits a block of text into clean sentences while protecting common abbreviations and decimals.
 */
export function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];

  const sentences: string[] = [];
  let buffer = "";

  for (let i = 0; i < normalized.length; i += 1) {
    const char = normalized[i];
    buffer += char;

    if (char === "." || char === "!" || char === "?") {
      const nextChar = normalized[i + 1] ?? "";
      const prevChar = normalized[i - 1] ?? "";

      // Skip decimals like 3.5 or ellipsis
      if (
        char === "." &&
        ((/\d/.test(prevChar) && /\d/.test(nextChar)) || nextChar === ".")
      ) {
        continue;
      }

      const tailWordMatch = buffer.slice(0, -1).match(/([\p{L}.]+)$/u);
      const tailToken = tailWordMatch?.[1]?.toLowerCase() ?? "";

      if (char === "." && ABBREVIATIONS.has(tailToken)) {
        continue;
      }

      if (!nextChar || /\s/.test(nextChar)) {
        const trimmed = buffer.trim();
        if (trimmed) sentences.push(trimmed);
        buffer = "";
      }
    }
  }

  const remainder = buffer.trim();
  if (remainder) {
    sentences.push(remainder);
  }

  return sentences;
}

/**
 * Splits arbitrary text into semantic chunks of 1-2 sentences for low-overload card reading.
 */
export function splitIntoSemanticChunks(text: string): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const paragraph of paragraphs) {
    const sentences = splitSentences(paragraph);
    let idx = 0;

    while (idx < sentences.length) {
      const current = sentences[idx];
      const currentWordCount = current.split(/\s+/).filter(Boolean).length;
      const next = sentences[idx + 1];

      if (currentWordCount >= 22 || !next) {
        chunks.push(current);
        idx += 1;
        continue;
      }

      const nextWordCount = next.split(/\s+/).filter(Boolean).length;
      if (currentWordCount + nextWordCount <= 34) {
        chunks.push(`${current} ${next}`);
        idx += 2;
      } else {
        chunks.push(current);
        idx += 1;
      }
    }
  }

  return chunks;
}

/**
 * Calculates reading time and cognitive load metrics for pasted or preset text.
 */
export function analyzeTextMetrics(text: string): TextMetrics {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      estimatedMinutes: 0,
      readingTimeLabel: "0 мин",
      cognitiveLoad: "low",
      cognitiveLoadLabel: "Нет текста",
      avgWordsPerSentence: 0,
      avgWordLength: 0,
    };
  }

  const words = trimmed.match(/[\p{L}\p{N}’'-]+/gu) ?? [];
  const wordCount = words.length;
  const sentences = splitSentences(trimmed);
  const sentenceCount = Math.max(1, sentences.length);

  const totalChars = words.reduce((sum, word) => sum + Array.from(word).length, 0);
  const avgWordLength = wordCount > 0 ? totalChars / wordCount : 0;
  const avgWordsPerSentence = wordCount / sentenceCount;

  const longWordsRatio =
    wordCount > 0
      ? words.filter((w) => Array.from(w).length >= 7).length / wordCount
      : 0;

  // Estimate reading time at ~190 WPM for dense/neurodivergent-friendly pacing
  const rawMinutes = wordCount / 190;
  const estimatedMinutes = Math.max(1, Math.ceil(rawMinutes));
  const readingTimeLabel =
    rawMinutes < 0.75 ? "< 1 мин" : `~${estimatedMinutes} мин`;

  const complexityScore =
    avgWordsPerSentence * 0.45 + avgWordLength * 2.1 + longWordsRatio * 20;

  let cognitiveLoad: CognitiveLoadLevel = "low";
  let cognitiveLoadLabel = "Низкая нагрузка";

  if (complexityScore >= 24 || avgWordsPerSentence >= 24) {
    cognitiveLoad = "high";
    cognitiveLoadLabel = "Высокая нагрузка";
  } else if (complexityScore >= 16 || avgWordsPerSentence >= 15) {
    cognitiveLoad = "moderate";
    cognitiveLoadLabel = "Средняя нагрузка";
  }

  return {
    wordCount,
    sentenceCount,
    estimatedMinutes,
    readingTimeLabel,
    cognitiveLoad,
    cognitiveLoadLabel,
    avgWordsPerSentence: Number(avgWordsPerSentence.toFixed(1)),
    avgWordLength: Number(avgWordLength.toFixed(1)),
  };
}
