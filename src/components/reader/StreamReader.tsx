"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff } from "lucide-react";
import type { SensorySettings } from "@/lib/types";
import { cn } from "@/lib/cn";
import { SpokenHighlightText } from "./SpokenHighlightText";

export interface StreamReaderProps {
  text: string;
  settings: SensorySettings;
  activeSpokenSentence?: string | null;
  onToggleFocusRuler: () => void;
}

/**
 * Stream reading viewport with configurable column width (55-75ch) and
 * an interactive Focus Ruler dimming the rest of the screen around the active line.
 */
export function StreamReader({
  text,
  settings,
  activeSpokenSentence = null,
  onToggleFocusRuler,
}: StreamReaderProps) {
  const articleRef = useRef<HTMLDivElement | null>(null);
  const topScrimRef = useRef<HTMLDivElement | null>(null);
  const bottomScrimRef = useRef<HTMLDivElement | null>(null);
  const bandGuideRef = useRef<HTMLDivElement | null>(null);

  const lineHeightPx = Math.round(settings.fontSizePx * settings.lineHeight);
  const bandHeightPx = Math.max(36, Math.round(lineHeightPx * 1.18));
  const offsetInArticleRef = useRef(0);

  const paragraphs = useMemo(() => {
    return text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [text]);

  const paintRulerBands = useCallback(() => {
    if (!settings.focusRulerEnabled || !articleRef.current) return;

    const rect = articleRef.current.getBoundingClientRect();
    const maxOffset = Math.max(0, rect.height - bandHeightPx);
    const clampedOffset = Math.min(
      maxOffset,
      Math.max(0, offsetInArticleRef.current)
    );
    offsetInArticleRef.current = clampedOffset;

    const bandTop = Math.max(0, Math.round(rect.top + clampedOffset));
    const bandBottom = Math.min(
      window.innerHeight,
      Math.round(bandTop + bandHeightPx)
    );

    if (topScrimRef.current) {
      topScrimRef.current.style.height = `${bandTop}px`;
    }
    if (bottomScrimRef.current) {
      bottomScrimRef.current.style.top = `${bandBottom}px`;
    }
    if (bandGuideRef.current) {
      bandGuideRef.current.style.top = `${bandTop}px`;
      bandGuideRef.current.style.height = `${Math.max(0, bandBottom - bandTop)}px`;
    }
  }, [bandHeightPx, settings.focusRulerEnabled]);

  useEffect(() => {
    if (!settings.focusRulerEnabled) return;

    offsetInArticleRef.current = 0;
    const rafId = window.requestAnimationFrame(() => {
      paintRulerBands();
    });

    const handleViewportChange = () => paintRulerBands();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onToggleFocusRuler();
      }
    };

    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onToggleFocusRuler, paintRulerBands, settings.focusRulerEnabled]);

  const stepRuler = useCallback(
    (direction: -1 | 1) => {
      if (!articleRef.current) return;
      const rect = articleRef.current.getBoundingClientRect();
      const maxOffset = Math.max(0, rect.height - bandHeightPx);
      const nextOffset = Math.min(
        maxOffset,
        Math.max(0, offsetInArticleRef.current + direction * lineHeightPx)
      );
      offsetInArticleRef.current = nextOffset;
      paintRulerBands();

      const nextScreenY = rect.top + nextOffset;
      if (nextScreenY < 96) {
        window.scrollBy({ top: nextScreenY - 120, behavior: "smooth" });
      } else if (nextScreenY + bandHeightPx > window.innerHeight - 64) {
        window.scrollBy({
          top: nextScreenY + bandHeightPx - window.innerHeight + 120,
          behavior: "smooth",
        });
      }
    },
    [bandHeightPx, lineHeightPx, paintRulerBands]
  );

  const handleArticlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!settings.focusRulerEnabled || !articleRef.current) return;
    const rect = articleRef.current.getBoundingClientRect();
    const pointerOffset = event.clientY - rect.top - bandHeightPx / 2;
    offsetInArticleRef.current = pointerOffset;
    paintRulerBands();
  };

  const handleArticleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!settings.focusRulerEnabled) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      stepRuler(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      stepRuler(-1);
    }
  };

  const fontClass =
    settings.fontProfile === "dyslexic"
      ? "font-dyslexic-mode"
      : settings.fontProfile === "mono"
        ? "font-mono-mode"
        : "font-sans-mode";

  const isPaper = settings.theme === "paper";
  const scrimClass = isPaper ? "bg-[#F4F1EA]/85" : "bg-black/80";
  const guideBorderClass = isPaper ? "border-[#B8B0A0]" : "border-[#404040]";

  return (
    <div className="relative flex flex-col gap-5">
      {settings.focusRulerEnabled && (
        <>
          <div
            ref={topScrimRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none fixed inset-x-0 top-0 z-40 transition-[height] duration-75",
              scrimClass
            )}
          />
          <div
            ref={bandGuideRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none fixed inset-x-0 z-40 border-y",
              guideBorderClass
            )}
          />
          <div
            ref={bottomScrimRef}
            aria-hidden="true"
            className={cn(
              "pointer-events-none fixed inset-x-0 bottom-0 z-40 transition-[top] duration-75",
              scrimClass
            )}
          />
        </>
      )}

      <div
        className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b"
        style={{ borderColor: "var(--reader-border)" }}
      >
        <span
          className="font-mono text-xs uppercase tracking-[0.12em]"
          style={{ color: "var(--reader-muted)" }}
        >
          Stream Mode · {settings.columnWidthCh}ch · {paragraphs.length || 0} абз.
        </span>

        <div className="relative z-50 flex flex-wrap items-center gap-2">
          {settings.focusRulerEnabled && (
            <>
              <button
                type="button"
                onClick={() => stepRuler(-1)}
                aria-label="Линейка фокуса вверх"
                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 min-h-9 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
                style={{
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-fg)",
                  backgroundColor: "var(--reader-bg)",
                }}
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepRuler(1)}
                aria-label="Линейка фокуса вниз"
                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 min-h-9 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
                style={{
                  borderColor: "var(--reader-border)",
                  color: "var(--reader-fg)",
                  backgroundColor: "var(--reader-bg)",
                }}
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}

          <button
            type="button"
            aria-pressed={settings.focusRulerEnabled}
            onClick={onToggleFocusRuler}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 min-h-9 text-xs font-medium cursor-pointer transition-opacity hover:opacity-80"
            style={{
              borderColor: settings.focusRulerEnabled
                ? "var(--reader-fg)"
                : "var(--reader-border)",
              color: settings.focusRulerEnabled
                ? "var(--reader-bg)"
                : "var(--reader-fg)",
              backgroundColor: settings.focusRulerEnabled
                ? "var(--reader-fg)"
                : "transparent",
            }}
          >
            {settings.focusRulerEnabled ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {settings.focusRulerEnabled ? "Выкл. линейку (Esc)" : "Линейка фокуса"}
            </span>
          </button>
        </div>
      </div>

      <div
        ref={articleRef}
        tabIndex={settings.focusRulerEnabled ? 0 : undefined}
        role={settings.focusRulerEnabled ? "region" : undefined}
        aria-label={
          settings.focusRulerEnabled
            ? "Область чтения с линейкой фокуса. Используйте стрелки вверх и вниз для перемещения строки."
            : undefined
        }
        onPointerMove={handleArticlePointerMove}
        onKeyDown={handleArticleKeyDown}
        className={cn(
          "mx-auto w-full space-y-6 text-pretty py-2",
          fontClass,
          settings.focusRulerEnabled && "cursor-ns-resize"
        )}
        style={{
          maxWidth: `${settings.columnWidthCh}ch`,
          fontSize: `${settings.fontSizePx}px`,
          lineHeight: settings.lineHeight,
          letterSpacing: `${settings.letterSpacingEm}em`,
        }}
      >
        {paragraphs.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--reader-muted)" }}>
            Введите текст или выберите демо-пресет выше, чтобы начать чтение в
            адаптивном режиме.
          </p>
        ) : (
          paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 12)}`}>
              <SpokenHighlightText
                text={paragraph}
                intensity={settings.bionicIntensity}
                activeSentence={activeSpokenSentence}
                theme={settings.theme}
              />
            </p>
          ))
        )}
      </div>
    </div>
  );
}
