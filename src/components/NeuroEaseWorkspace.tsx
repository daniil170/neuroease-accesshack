"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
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
import { useSensorySettings, useSpeech } from "@/hooks";
import { cn } from "@/lib/cn";
import { DEMO_TEXT_PRESETS, SENSORY_PRESETS } from "@/lib/presets";

const SPLASH_SEEN_KEY = "neuroease:splash-seen:v1";
const splashListeners = new Set<() => void>();

function subscribeSplashStore(listener: () => void): () => void {
  splashListeners.add(listener);
  return () => {
    splashListeners.delete(listener);
  };
}

function getSplashSeenSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

function getSplashSeenServerSnapshot(): boolean {
  // Keep SSR and initial Lighthouse parse unobstructed before client session check
  return true;
}

function setSplashSeenStorage(seen: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (seen) {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } else {
      window.sessionStorage.removeItem(SPLASH_SEEN_KEY);
    }
  } catch {
    // Ignore restricted storage environments
  }
  splashListeners.forEach((listener) => listener());
}

/**
 * Primary NeuroEase monochrome workspace shell housing the once-per-session splash intro,
 * cognitive text input, sensory adaptation panel, reader/breakdown modes,
 * Web Audio noise generator, and Web Speech synthesis.
 */
export function NeuroEaseWorkspace() {
  const splashSeen = useSyncExternalStore(
    subscribeSplashStore,
    getSplashSeenSnapshot,
    getSplashSeenServerSnapshot
  );
  const showSplash = !splashSeen;

  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sourceText, setSourceText] = useState<string>(DEMO_TEXT_PRESETS[0].text);
  const [resetToken, setResetToken] = useState(0);
  const [activeCardText, setActiveCardText] = useState<string | null>(null);

  const { settings, updateSetting, applyPreset, resetSettings } =
    useSensorySettings();
  const speech = useSpeech();

  const mainHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const wasSplashVisibleRef = useRef(false);

  const handleSplashComplete = useCallback(() => {
    setSplashSeenStorage(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setSplashSeenStorage(false);
  }, []);

  const handleSourceTextChange = useCallback(
    (nextText: string) => {
      speech.stop();
      setSourceText(nextText);
      setResetToken((prev) => prev + 1);
    },
    [speech]
  );

  const handleCardTurn = useCallback(() => {
    speech.stop();
  }, [speech]);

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
              aria-label="Workspace actions"
              className="flex items-center gap-2"
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={resetSettings}
                leadingIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
              >
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReplayIntro}
                leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
              >
                Replay Intro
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
              Cognitive adaptation, audio masking, and task breakdown without overload
            </h1>

            <p className="max-w-[65ch] text-sm leading-relaxed text-[#A3A3A3] text-pretty sm:text-base">
              Tailor reading to your sensory profile, synthesize calming brown
              or pink noise, listen with synchronized sentence highlighting, or
              break dense briefs into gentle micro-steps.
            </p>

            <div
              role="group"
              aria-label="Quick sensory presets"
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
            onChange={handleSourceTextChange}
            onLoadPreset={handleSourceTextChange}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
            <div className="flex flex-col gap-6">
              <ReaderViewport
                text={sourceText}
                resetToken={resetToken}
                settings={settings}
                activeSpokenSentence={speech.activeSentenceText}
                onModeChange={(mode) => updateSetting("readerMode", mode)}
                onToggleFocusRuler={() =>
                  updateSetting("focusRulerEnabled", !settings.focusRulerEnabled)
                }
                onActiveCardChange={setActiveCardText}
                onCardTurn={handleCardTurn}
              />

              <Card>
                <CardHeader>
                  <CardTitle>Sensory Control Bar</CardTitle>
                  <CardDescription>
                    All settings are automatically saved to localStorage
                  </CardDescription>
                </CardHeader>
                <SensoryControlBar
                  settings={settings}
                  onUpdate={updateSetting}
                />
              </Card>
            </div>

            <aside
              aria-label="Multisensory focus tools"
              className="flex flex-col gap-6"
            >
              <NoiseGenerator />
              <SpeechReader
                text={sourceText}
                activeCardText={cardTextForSpeech}
                speech={speech}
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
                <span>Shortcuts</span>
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
