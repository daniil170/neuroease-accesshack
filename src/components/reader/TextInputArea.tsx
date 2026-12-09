"use client";

import { useId, useMemo } from "react";
import { Eraser, Sparkles } from "lucide-react";
import { analyzeTextMetrics } from "@/lib/textAnalysis";
import { DEMO_TEXT_PRESETS } from "@/lib/presets";
import { cn } from "@/lib/cn";
import { Button, Card } from "@/components/ui";

export interface TextInputAreaProps {
  value: string;
  onChange: (nextText: string) => void;
  onLoadPreset: (text: string) => void;
}

/**
 * Cognitive text input workspace with instant English demo chips and live load metrics.
 */
export function TextInputArea({
  value,
  onChange,
  onLoadPreset,
}: TextInputAreaProps) {
  const textareaId = useId();
  const metricsId = useId();

  const metrics = useMemo(() => analyzeTextMetrics(value), [value]);

  const loadBadgeStyle =
    metrics.cognitiveLoad === "high"
      ? "border-white bg-white text-black"
      : metrics.cognitiveLoad === "moderate"
        ? "border-[#525252] bg-[#171717] text-white"
        : "border-[#262626] bg-[#0A0A0A] text-[#A3A3A3]";

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#171717] pb-3">
        <h2 className="text-base font-semibold tracking-[-0.015em] text-white">
          Text Input Workspace
        </h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={!value.trim()}
          onClick={() => onChange("")}
          aria-label="Clear text input"
          leadingIcon={<Eraser className="h-3.5 w-3.5" />}
        >
          Clear
        </Button>
      </div>

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Demo text presets"
      >
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A3A3A3] mr-1">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Demo presets:
        </span>
        {DEMO_TEXT_PRESETS.map((preset) => {
          const isActive = value.trim() === preset.text.trim();
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onLoadPreset(preset.text)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 min-h-9 text-xs font-medium transition-colors duration-150 cursor-pointer",
                isActive
                  ? "border-white bg-white text-black"
                  : "border-[#404040] bg-black text-[#E5E5E5] hover:border-[#737373] hover:text-white"
              )}
            >
              <span>{preset.label}</span>
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.08em]",
                  isActive ? "text-[#262626]" : "text-[#949494]"
                )}
              >
                {preset.tag}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={textareaId}
          className="text-xs font-medium text-[#A3A3A3]"
        >
          Paste any article, client brief, or technical documentation to adapt it
        </label>
        <textarea
          id={textareaId}
          rows={5}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={metricsId}
          placeholder="Paste text here or load a demo preset above…"
          className="w-full resize-y rounded-xl border border-[#404040] bg-black px-4 py-3 text-sm leading-relaxed text-white placeholder:text-[#949494] transition-colors focus:border-white"
        />
      </div>

      <div
        id={metricsId}
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[#171717] pt-3 text-xs"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[#A3A3A3] tabular-nums">
          <span>{metrics.wordCount} words</span>
          <span>{metrics.sentenceCount} sentences</span>
          <span>Reading time: {metrics.readingTimeLabel}</span>
          {metrics.wordCount > 0 && (
            <span className="hidden sm:inline text-[#949494]">
              ~{metrics.avgWordsPerSentence} words/sent · {metrics.avgWordLength} chars/word
            </span>
          )}
        </div>

        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium",
            loadBadgeStyle
          )}
        >
          {metrics.cognitiveLoadLabel}
        </span>
      </div>
    </Card>
  );
}
