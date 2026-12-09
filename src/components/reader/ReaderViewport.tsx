"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Layers, AlignLeft } from "lucide-react";
import { SAMPLE_READING_PARAGRAPHS } from "@/lib/presets";
import type { SensorySettings } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui";
import { BionicText } from "./BionicText";

export interface ReaderViewportProps {
  settings: SensorySettings;
  paragraphs?: string[];
  onToggleMode?: () => void;
}

/**
 * Isolated cognitive reading surface supporting scroll and card modes with scoped sensory themes.
 */
export function ReaderViewport({
  settings,
  paragraphs = SAMPLE_READING_PARAGRAPHS,
  onToggleMode,
}: ReaderViewportProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const safeIndex = Math.min(cardIndex, Math.max(0, paragraphs.length - 1));
  const isCardMode = settings.readerMode === "cards";

  return (
    <div
      data-reader-theme={settings.theme}
      className={cn(
        "rounded-2xl border p-6 sm:p-8 transition-colors duration-200",
        settings.fontProfile === "dyslexic" && "font-dyslexic-mode"
      )}
      style={{
        backgroundColor: "var(--reader-bg)",
        color: "var(--reader-fg)",
        borderColor: "var(--reader-border)",
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b"
        style={{ borderColor: "var(--reader-border)" }}
      >
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono uppercase tracking-[0.14em]"
            style={{ color: "var(--reader-muted)" }}
          >
            {isCardMode
              ? `Карточка ${safeIndex + 1} / ${paragraphs.length}`
              : `Непрерывный поток · ${paragraphs.length} абз.`}
          </span>
        </div>

        {onToggleMode && (
          <button
            type="button"
            onClick={onToggleMode}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 min-h-9 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
            }}
          >
            {isCardMode ? (
              <>
                <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Лента</span>
              </>
            ) : (
              <>
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Карточки</span>
              </>
            )}
          </button>
        )}
      </div>

      <article
        className="max-w-[64ch] space-y-5 text-pretty"
        style={{
          fontSize: `${settings.fontSizeRem}rem`,
          lineHeight: settings.lineHeight,
          letterSpacing:
            settings.fontProfile === "dyslexic"
              ? `${Math.max(0.03, settings.letterSpacingEm)}em`
              : `${settings.letterSpacingEm}em`,
        }}
      >
        {isCardMode ? (
          <p>
            <BionicText
              text={paragraphs[safeIndex] ?? ""}
              enabled={settings.bionicEnabled}
              intensity={settings.bionicIntensity}
            />
          </p>
        ) : (
          paragraphs.map((paragraph, index) => (
            <p key={index}>
              <BionicText
                text={paragraph}
                enabled={settings.bionicEnabled}
                intensity={settings.bionicIntensity}
              />
            </p>
          ))
        )}
      </article>

      {isCardMode && paragraphs.length > 1 && (
        <div
          className="flex items-center justify-between gap-3 pt-6 mt-6 border-t"
          style={{ borderColor: "var(--reader-border)" }}
        >
          <Button
            size="sm"
            variant="outline"
            disabled={safeIndex === 0}
            leadingIcon={<ChevronLeft className="h-4 w-4" />}
            onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
              backgroundColor: "transparent",
            }}
            className="hover:opacity-80"
          >
            Назад
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={safeIndex >= paragraphs.length - 1}
            trailingIcon={<ChevronRight className="h-4 w-4" />}
            onClick={() =>
              setCardIndex((prev) => Math.min(paragraphs.length - 1, prev + 1))
            }
            style={{
              borderColor: "var(--reader-border)",
              color: "var(--reader-fg)",
              backgroundColor: "transparent",
            }}
            className="hover:opacity-80"
          >
            Далее
          </Button>
        </div>
      )}
    </div>
  );
}
