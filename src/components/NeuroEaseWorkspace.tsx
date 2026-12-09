"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { NeuroEaseLogo, SplashIntro } from "@/components/brand";
import { ReaderViewport, SensoryThemeBar } from "@/components/reader";
import { NoiseGenerator, SpeechReader, TaskDecomposer } from "@/components/tools";
import { Button, Card, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { useSensorySettings } from "@/hooks";
import { cn } from "@/lib/cn";
import { SENSORY_PRESETS } from "@/lib/presets";

/**
 * Primary NeuroEase monochrome workspace shell housing the splash intro,
 * sensory calibration controls, cognitive reader, and assistive tools.
 */
export function NeuroEaseWorkspace() {
  const [showSplash, setShowSplash] = useState(true);
  const { settings, updateSetting, applyPreset, resetSettings } =
    useSensorySettings();
  const mainHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const wasSplashVisibleRef = useRef(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (wasSplashVisibleRef.current && !showSplash) {
      mainHeadingRef.current?.focus();
    }
    wasSplashVisibleRef.current = showSplash;
  }, [showSplash]);

  return (
    <>
      <SplashIntro isVisible={showSplash} onComplete={handleSplashComplete} />

      <div
        inert={showSplash}
        className="flex min-h-screen flex-col bg-black text-white"
      >
        <header className="sticky top-0 z-30 border-b border-[#171717] bg-black/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <NeuroEaseLogo size={32} strokeWidth={5.5} showFrame />
              <div className="flex flex-col">
                <span className="text-sm font-semibold tracking-[-0.01em] text-white">
                  NeuroEase
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#A3A3A3]">
                  LumenFlow · AccessHack
                </span>
              </div>
            </div>

            <nav
              aria-label="Действия рабочей области"
              className="flex items-center gap-2"
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={resetSettings}
                leadingIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
              >
                Сброс
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSplash(true)}
                leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Повторить интро
              </Button>
            </nav>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10"
        >
          <section
            aria-labelledby="workspace-title"
            className="flex flex-col gap-4 border-b border-[#171717] pb-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#262626] bg-[#0A0A0A] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A3A3A3]">
                Monochrome Accessibility System
              </span>
            </div>

            <h1
              id="workspace-title"
              ref={mainHeadingRef}
              tabIndex={-1}
              className="max-w-3xl text-2xl font-semibold tracking-[-0.025em] text-white text-balance sm:text-4xl focus:outline-none"
            >
              Спокойная когнитивная среда для чтения, фокуса и декомпозиции
            </h1>

            <p className="max-w-[65ch] text-sm leading-relaxed text-[#A3A3A3] text-pretty sm:text-base">
              Строгий монохромный интерфейс без визуального шума, мерцания и
              лишних раздражителей. Настройте типографику OpenDyslexic,
              Bionic-якоря, аудиомаскинг и разбиение задач под свой сенсорный
              профиль.
            </p>

            <div
              role="group"
              aria-label="Быстрые сенсорные пресеты"
              className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3"
            >
              {SENSORY_PRESETS.map((preset) => {
                const isSelected =
                  settings.theme === (preset.settings.theme ?? settings.theme) &&
                  settings.fontProfile ===
                    (preset.settings.fontProfile ?? settings.fontProfile) &&
                  settings.bionicEnabled ===
                    (preset.settings.bionicEnabled ?? settings.bionicEnabled);

                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => applyPreset(preset)}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-colors duration-150 cursor-pointer",
                      isSelected
                        ? "border-white bg-[#171717]"
                        : "border-[#262626] bg-[#0A0A0A] hover:border-[#404040]"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white">
                        {preset.name}
                      </span>
                      <span className="font-mono text-[11px] text-[#A3A3A3]">
                        {preset.audience}
                      </span>
                    </div>
                    <span className="text-xs leading-relaxed text-[#A3A3A3]">
                      {preset.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start">
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Калибровка когнитивного ридера</CardTitle>
                  <CardDescription>
                    Параметры поверхности чтения, шрифта и Bionic Reading
                    сохраняются локально
                  </CardDescription>
                </CardHeader>
                <SensoryThemeBar
                  settings={settings}
                  onUpdate={updateSetting}
                />
              </Card>

              <ReaderViewport
                settings={settings}
                onToggleMode={() =>
                  updateSetting(
                    "readerMode",
                    settings.readerMode === "cards" ? "scroll" : "cards"
                  )
                }
              />
            </div>

            <aside
              aria-label="Инструменты концентрации"
              className="flex flex-col gap-6"
            >
              <NoiseGenerator />
              <SpeechReader />
              <TaskDecomposer />
            </aside>
          </div>
        </main>

        <footer className="border-t border-[#171717] bg-black">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#A3A3A3] sm:px-6">
            <span>NeuroEase (LumenFlow) · Hack4Service: AccessHack</span>
            <span className="font-mono">
              WCAG Focus · OpenDyslexic · Reduced Motion Ready
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}
