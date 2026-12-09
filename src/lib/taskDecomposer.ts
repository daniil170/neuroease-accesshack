import { splitSentences } from "./textAnalysis";
import type { TaskMicroStep } from "./types";

function clampMinutes(raw: number): number {
  return Math.min(5, Math.max(2, Math.round(raw)));
}

function cleanClause(raw: string): string {
  return raw
    .replace(/^[-*•\d.)\s]+/, "")
    .replace(
      /^(?:and|then|next|also|plus|finally|first|second|meanwhile|и|затем|далее|также|потом|сначала|во-первых|во-вторых)\s+/i,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();
}

function summarizeClause(clause: string, isRussian: boolean): string {
  const words = clause.split(/\s+/).filter(Boolean);
  if (words.length <= 13) {
    const capitalized = clause.charAt(0).toUpperCase() + clause.slice(1);
    return capitalized.replace(/[;,:]+$/, "");
  }

  const compact = words.slice(0, 12).join(" ").replace(/[;,:]+$/, "");
  const prefix = isRussian ? "Разобрать: " : "Review & act: ";
  return `${prefix}${compact}…`;
}

/**
 * Deterministic client/server NLP fallback decomposer that turns dense text or briefs
 * into 3-6 low-friction 2-5 minute micro-steps without external API dependencies.
 */
export function decomposeTextLocally(rawText: string): TaskMicroStep[] {
  const trimmed = rawText.trim();
  const isRussian = /[\u0400-\u04FF]/.test(trimmed);

  if (!trimmed) {
    return isRussian
      ? [
          {
            id: "local-empty-1",
            title: "Вставьте текст или выберите пресет для анализа",
            estimatedMinutes: 2,
            completed: false,
          },
          {
            id: "local-empty-2",
            title: "Выделите одну первую задачу без спешки",
            estimatedMinutes: 3,
            completed: false,
          },
          {
            id: "local-empty-3",
            title: "Отметьте первый выполненный микро-шаг",
            estimatedMinutes: 2,
            completed: false,
          },
        ]
      : [
          {
            id: "local-empty-1",
            title: "Paste text or load a demo preset above",
            estimatedMinutes: 2,
            completed: false,
          },
          {
            id: "local-empty-2",
            title: "Pick the smallest starting action",
            estimatedMinutes: 3,
            completed: false,
          },
          {
            id: "local-empty-3",
            title: "Complete and check off your first step",
            estimatedMinutes: 2,
            completed: false,
          },
        ];
  }

  // Split by explicit lines/lists first, then sentences and conjunction/comma clauses
  const lines = trimmed
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const rawCandidates: string[] = [];

  for (const line of lines) {
    const sentences = splitSentences(line);
    for (const sentence of sentences) {
      const subClauses = sentence
        .split(
          /(?:;|,\s+(?:and|then|while|plus|or)\s+|\s+(?:and|then|next|while)\s+|,\s+(?:и|а|затем|плюс)\s+)/i
        )
        .map(cleanClause)
        .filter((part) => part.split(/\s+/).length >= 4);

      if (subClauses.length >= 2) {
        rawCandidates.push(...subClauses);
      } else {
        const cleaned = cleanClause(sentence);
        if (cleaned.length >= 8) {
          rawCandidates.push(cleaned);
        }
      }
    }
  }

  // Deduplicate and take up to 6 balanced actions
  const unique: string[] = [];
  for (const candidate of rawCandidates) {
    const normalized = candidate.toLowerCase();
    if (!unique.some((item) => item.toLowerCase() === normalized)) {
      unique.push(candidate);
    }
  }

  const selected = unique.slice(0, 6);

  // Ensure at least 3 elementary steps for ADHD anti-paralysis scaffolding
  if (selected.length < 3) {
    const core = cleanClause(splitSentences(trimmed)[0] ?? trimmed);
    const shortTopic = core.split(/\s+/).slice(0, 7).join(" ");

    const defaults = isRussian
      ? [
          `Прочитать и выделить ключевую цель: ${shortTopic}`,
          "Разбить главный блок на одно черновое действие",
          "Зафиксировать итоговый результат и закрыть шаг",
        ]
      : [
          `Scan key requirement: ${shortTopic}`,
          "Draft the smallest possible first action without polishing",
          "Verify completion against one concrete check",
        ];

    for (const fallbackStep of defaults) {
      if (selected.length >= 3) break;
      selected.push(fallbackStep);
    }
  }

  return selected.slice(0, 6).map((clause, index) => {
    const wordCount = clause.split(/\s+/).filter(Boolean).length;
    const estimatedMinutes = clampMinutes(2 + Math.floor(wordCount / 7));

    return {
      id: `nlp-step-${index + 1}`,
      title: summarizeClause(clause, isRussian),
      estimatedMinutes,
      completed: false,
    };
  });
}
