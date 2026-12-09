"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, RotateCcw, SlidersHorizontal } from "lucide-react";
import { NeuroEaseLogo, SplashIntro } from "@/components/brand";
import {
  ReaderViewport,
  SensoryControlBar,
  TextInputArea,
} from "@/components/reader";
import { NoiseGenerator, SpeechReader } from "@/components/tools";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  KeyboardShortcutsModal,
} from "@/components/ui";
import { useSensorySettings } from "@/hooks";
import { cn } from "@/lib/cn";
import { DEMO_TEXT_PRESETS, SENSORY_PRESETS } from "@/lib/presets";

/**
 * Primary NeuroEase monochrome workspace shell housing the splash intro,
 * cognitive text input, sensory adaptation panel, reader/breakdown modes,
 * Web Audio noise generator, and Web Speech synthesis.
 */
export function NeuroEaseWorkspace() {
  const [showSplash, setShowSplash] = useState(true);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sourceText, setSourceText] = useState<string>(DEMO_TEXT_PRESETS[0].text);
  const [resetToken, setResetToken] = useState(0);
  const [activeCardText, setActiveCardText] = useState<string | null>(null);
  const [activeSpokenSentence, setActiveSpokenSentence] = useState<
    string | null
  >(null);

  const { settings, updateSetting, applyPreset, resetSettings } =
    useSensorySettings();

  const mainHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const wasSplashVisibleRef = useRef(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleLoadPresetText = useCallback((nextText: string) => {
    setSourceText(nextText);
    setResetToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (wasSplashVisibleRef.current && !showSplash) {
      mainHeadingRef.current?.focus();
    }
    wasSplashVisibleRef.current = showSplash;
  }, [showSplash]);

  useEffect(() => {
    const handleGlobalShortcuts = (event: KeyboardEvent) => {
      if (showSplash) return;
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName ?? "";
      if (
        tagName === "TEXTAREA" ||
        tagName === "INPUT" ||
        tagName === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "?") {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleGlobalShortcuts);
    return () => window.removeEventListener("keydown", handleGlobalShortcuts);
  }, [showSplash]);

  const cardTextForSpeech =
    settings.readerMode === "cards" ? activeCardText : null;

  return (
    <>
      <SplashIntro isVisible={showSplash} onComplete={handleSplashComplete} />

      <div
        inert={showSplash}
        className="flex min-h-screen flex-col bg-black text-white"
      >
        <header className="sticky top-0 z-30 border-b border-[#171717] bg-black/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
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
                Multisensory Cognitive Workspace
              </span>
            </div>

            <h1
              id="workspace-title"
              ref={mainHeadingRef}
              tabIndex={-1}
              className="max-w-3xl text-2xl font-semibold tracking-[-0.025em] text-white text-balance sm:text-4xl focus:outline-none"
            >
              Когнитивная адаптация, аудиомаскинг и декомпозиция без перегруза
            </h1>

            <p className="max-w-[65ch] text-sm leading-relaxed text-[#A3A3A3] text-pretty sm:text-base">
              Настройте чтение под свой сенсорный профиль, включите синтез
              коричневого или розового шума, прослушайте текст с подсветкой фраз
              или разбейте сложное ТЗ на спокойные микро-шаги.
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
                  settings.bionicIntensity ===
                    (preset.settings.bionicIntensity ??
                      settings.bionicIntensity) &&
                  settings.readerMode ===
                    (preset.settings.readerMode ?? settings.readerMode);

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

          <TextInputArea
            value={sourceText}
            onChange={setSourceText}
            onLoadPreset={handleLoadPresetText}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div className="flex flex-col gap-6">
              <ReaderViewport
                text={sourceText}
                resetToken={resetToken}
                settings={settings}
                activeSpokenSentence={activeSpokenSentence}
                onModeChange={(mode) => updateSetting("readerMode", mode)}
                onToggleFocusRuler={() =>
                  updateSetting("focusRulerEnabled", !settings.focusRulerEnabled)
                }
                onActiveCardChange={setActiveCardText}
              />

              <Card>
                <CardHeader>
                  <CardTitle>Панель сенсорной адаптации</CardTitle>
                  <CardDescription>
                    Все параметры автоматически сохраняются в localStorage
                  </CardDescription>
                </CardHeader>
                <SensoryControlBar
                  settings={settings}
                  onUpdate={updateSetting}
                />
              </Card>
            </div>

            <aside
              aria-label="Мультисенсорные инструменты"
              className="flex flex-col gap-6"
            >
              <NoiseGenerator />
              <SpeechReader
                text={sourceText}
                activeCardText={cardTextForSpeech}
                onActiveSentenceChange={setActiveSpokenSentence}
              />
            </aside>
          </div>
        </main>

        <footer className="border-t border-[#171717] bg-black">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[#A3A3A3] sm:px-6">
            <span>NeuroEase (LumenFlow) · Hack4Service: AccessHack</span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono">
                AudioWorklet · Web Speech · Gemini + Local NLP
              </span>
              <Button
                variant="outline"
                size="sm"
                aria-haspopup="dialog"
                aria-expanded={shortcutsOpen}
                onClick={() => setShortcutsOpen(true)}
                leadingIcon={<Keyboard className="h-3.5 w-3.5" />}
              >
                <span>Горячие клавиши</span>
                <kbd className="ml-1.5 rounded border border-[#404040] bg-black px-1.5 py-0.5 font-mono text-[10px] text-white">
                  ?
                </kbd>
              </Button>
            </div>
          </div>
        </footer>
      </div>

      <KeyboardShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </>
  );
}
