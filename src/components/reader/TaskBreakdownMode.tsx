"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Cpu, ListChecks, Pause, Play, Sparkles } from "lucide-react";
import { decomposeTextLocally } from "@/lib/taskDecomposer";
import type {
  DecomposeResponse,
  DecompositionEngine,
  SensorySettings,
  TaskMicroStep,
} from "@/lib/types";
import { cn } from "@/lib/cn";

export interface TaskBreakdownModeProps {
  text: string;
  settings: SensorySettings;
}

async function requestDecompose(
  sourceText: string,
  signal?: AbortSignal
): Promise<DecomposeResponse> {
  try {
    const res = await fetch("/api/decompose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: sourceText }),
      signal,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as DecomposeResponse;
    if (Array.isArray(data.steps) && data.steps.length > 0) {
      return data;
    }

    throw new Error("Invalid steps payload");
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    return {
      steps: decomposeTextLocally(sourceText),
      engine: "local-nlp",
      note: "Using private client-side NLP decomposer with zero external data transfer.",
    };
  }
}

/**
 * Micro-Steps (Task Breakdown Mode): converts dense briefs or text into 3-6
 * 2-5 minute elementary actions via /api/decompose (Gemini with seamless local NLP fallback),
 * paired with checkboxes and a calm, non-ticking visual focus progress line.
 */
export function TaskBreakdownMode({
  text,
  settings,
}: TaskBreakdownModeProps) {
  const [steps, setSteps] = useState<TaskMicroStep[]>(() =>
    decomposeTextLocally(text)
  );
  const [engine, setEngine] = useState<DecompositionEngine>("local-nlp");
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);
  const [focusProgress, setFocusProgress] = useState(0);
  const focusStartedAtRef = useRef<number | null>(null);

  const applyResponse = useCallback((data: DecomposeResponse) => {
    setSteps(data.steps);
    setEngine(data.engine);
    setStatusNote(data.note ?? null);
    setFocusedStepId(null);
    setFocusProgress(0);
    setLoading(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    requestDecompose(text, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          applyResponse(data);
        }
      })
      .catch(() => {
        // Ignore AbortError on unmount or rapid text updates
      });

    return () => controller.abort();
  }, [applyResponse, text]);

  const handleManualRegenerate = () => {
    setLoading(true);
    setFocusedStepId(null);
    setFocusProgress(0);
    void requestDecompose(text).then(applyResponse);
  };

  const focusedStep = useMemo(
    () => steps.find((step) => step.id === focusedStepId) ?? null,
    [focusedStepId, steps]
  );

  useEffect(() => {
    if (!focusedStep) return;

    const durationMs = Math.max(120_000, focusedStep.estimatedMinutes * 60_000);
    focusStartedAtRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const started = focusStartedAtRef.current ?? Date.now();
      const ratio = Math.min(1, (Date.now() - started) / durationMs);
      setFocusProgress(ratio);

      if (ratio >= 1) {
        window.clearInterval(intervalId);
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [focusedStep]);

  const toggleStepCompleted = (id: string) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, completed: !step.completed } : step
      )
    );
    if (focusedStepId === id) {
      setFocusedStepId(null);
      setFocusProgress(0);
    }
  };

  const toggleFocusForStep = (step: TaskMicroStep) => {
    if (focusedStepId === step.id) {
      setFocusedStepId(null);
      setFocusProgress(0);
      return;
    }
    setFocusProgress(0);
    setFocusedStepId(step.id);
  };

  const completedCount = steps.filter((step) => step.completed).length;

  const fontClass =
    settings.fontProfile === "dyslexic"
      ? "font-dyslexic-mode"
      : settings.fontProfile === "mono"
        ? "font-mono-mode"
        : "font-sans-mode";

  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
        style={{ borderColor: "var(--reader-border)" }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px]"
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
            }}
          >
            {engine === "gemini" ? (
              <Sparkles className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Cpu className="h-3 w-3" aria-hidden="true" />
            )}
            <span>
              {engine === "gemini" ? "Gemini AI" : "Local NLP (Private)"}
            </span>
          </span>

          <span
            className="font-mono text-xs tabular-nums"
            style={{ color: "var(--reader-muted)" }}
          >
            Completed: {completedCount}/{steps.length}
          </span>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleManualRegenerate}
          className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 min-h-9 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80 disabled:opacity-45"
          style={{
            borderColor: "var(--reader-border)",
            color: "var(--reader-fg)",
          }}
        >
          <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{loading ? "Analyzing…" : "Regenerate Steps"}</span>
        </button>
      </div>

      {statusNote && (
        <p
          className="text-xs leading-relaxed"
          style={{ color: "var(--reader-muted)" }}
        >
          {statusNote}
        </p>
      )}

      <ol
        aria-label="Micro-step checklist"
        className={cn("space-y-3", fontClass)}
      >
        {steps.map((step, index) => {
          const isFocused = focusedStepId === step.id;
          return (
            <li
              key={step.id}
              className="rounded-xl border p-4 transition-colors"
              style={{
                borderColor: isFocused
                  ? "var(--reader-fg)"
                  : "var(--reader-border)",
                opacity: step.completed ? 0.58 : 1,
              }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  aria-pressed={step.completed}
                  onClick={() => toggleStepCompleted(step.id)}
                  className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors"
                    style={{
                      borderColor: step.completed
                        ? "var(--reader-fg)"
                        : "var(--reader-border)",
                      backgroundColor: step.completed
                        ? "var(--reader-fg)"
                        : "transparent",
                      color: step.completed
                        ? "var(--reader-bg)"
                        : "transparent",
                    }}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>

                  <span className="flex flex-col gap-1">
                    <span
                      className={cn(
                        "text-sm sm:text-base leading-snug",
                        step.completed && "line-through"
                      )}
                      style={{ color: "var(--reader-fg)" }}
                    >
                      <span
                        className="font-mono text-xs mr-2"
                        style={{ color: "var(--reader-muted)" }}
                      >
                        0{index + 1}
                      </span>
                      {step.title}
                    </span>
                  </span>
                </button>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-8 sm:pl-0">
                  <span
                    className="font-mono text-xs tabular-nums"
                    style={{ color: "var(--reader-muted)" }}
                  >
                    ~{step.estimatedMinutes} min
                  </span>

                  {!step.completed && (
                    <button
                      type="button"
                      aria-pressed={isFocused}
                      onClick={() => toggleFocusForStep(step)}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 min-h-8 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
                      style={{
                        borderColor: isFocused
                          ? "var(--reader-fg)"
                          : "var(--reader-border)",
                        backgroundColor: isFocused
                          ? "var(--reader-fg)"
                          : "transparent",
                        color: isFocused
                          ? "var(--reader-bg)"
                          : "var(--reader-fg)",
                      }}
                    >
                      {isFocused ? (
                        <>
                          <Pause className="h-3 w-3" aria-hidden="true" />
                          <span>Focusing</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" aria-hidden="true" />
                          <span>Focus</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isFocused && (
                <div className="mt-3 pt-2">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="font-mono text-[10px] uppercase tracking-[0.12em]"
                      style={{ color: "var(--reader-muted)" }}
                    >
                      {focusProgress >= 1
                        ? "Gentle interval complete — feel free to check off this step"
                        : "Calm single-step focus"}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Focus progress for step ${index + 1}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(focusProgress * 100)}
                    className="h-1 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--reader-border)" }}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${Math.max(4, Math.round(focusProgress * 100))}%`,
                        backgroundColor: "var(--reader-fg)",
                      }}
                    />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
