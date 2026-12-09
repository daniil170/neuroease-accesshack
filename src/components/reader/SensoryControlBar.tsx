"use client";

import { motion, useReducedMotion } from "framer-motion";
import { READER_THEME_META } from "@/lib/presets";
import type {
  BionicIntensity,
  FontProfile,
  ReaderSensoryTheme,
  SensorySettings,
} from "@/lib/types";
import { cn } from "@/lib/cn";
import { Slider, Switch } from "@/components/ui";

export interface SensoryControlBarProps {
  settings: SensorySettings;
  onUpdate: <K extends keyof SensorySettings>(
    key: K,
    value: SensorySettings[K]
  ) => void;
}

const BIONIC_OPTIONS: Array<{ value: BionicIntensity; label: string }> = [
  { value: "off", label: "Off" },
  { value: "light", label: "Light" },
  { value: "strong", label: "Strong" },
];

const FONT_OPTIONS: Array<{ value: FontProfile; label: string; sub: string }> = [
  { value: "sans", label: "Sans", sub: "Inter" },
  { value: "mono", label: "Mono", sub: "JetBrains" },
  { value: "dyslexic", label: "Dyslexic", sub: "OpenDyslexic" },
];

const THEME_KEYS: ReaderSensoryTheme[] = ["void", "charcoal", "paper"];

/**
 * Sensory adaptation control panel managing Bionic intensity, typography,
 * spacing sliders, column measure, and isolated reader color surfaces.
 */
export function SensoryControlBar({
  settings,
  onUpdate,
}: SensoryControlBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isStreamMode = settings.readerMode === "stream";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#A3A3A3] mb-1">
            Bionic Reading
          </legend>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#262626] bg-black p-1">
            {BIONIC_OPTIONS.map((option) => {
              const active = settings.bionicIntensity === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate("bionicIntensity", option.value)}
                  className={cn(
                    "relative rounded-lg px-3 py-2 min-h-9 text-xs font-medium transition-colors duration-150 cursor-pointer",
                    active ? "text-black" : "text-[#A3A3A3] hover:text-white"
                  )}
                >
                  {active &&
                    (prefersReducedMotion ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-white"
                      />
                    ) : (
                      <motion.span
                        layoutId="bionic-intensity-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-lg bg-white"
                      />
                    ))}
                  <span className="relative z-10">{option.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#A3A3A3] mb-1">
            Typography
          </legend>
          <div className="grid grid-cols-3 gap-1.5">
            {FONT_OPTIONS.map((font) => {
              const active = settings.fontProfile === font.value;
              return (
                <button
                  key={font.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate("fontProfile", font.value)}
                  className={cn(
                    "flex flex-col items-start justify-center rounded-xl border px-3 py-2 min-h-11 text-left transition-colors duration-150 cursor-pointer",
                    active
                      ? "border-white bg-[#171717] text-white"
                      : "border-[#262626] bg-black text-[#A3A3A3] hover:border-[#404040] hover:text-white"
                  )}
                >
                  <span className="text-xs font-medium">{font.label}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      active ? "text-[#D4D4D4]" : "text-[#949494]"
                    )}
                  >
                    {font.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#A3A3A3] mb-1">
          Reader Color Scheme
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {THEME_KEYS.map((themeKey) => {
            const meta = READER_THEME_META[themeKey];
            const active = settings.theme === themeKey;
            return (
              <button
                key={themeKey}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdate("theme", themeKey)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 min-h-11 text-left transition-colors duration-150 cursor-pointer",
                  active
                    ? "border-white bg-[#171717] text-white"
                    : "border-[#262626] bg-black text-[#A3A3A3] hover:border-[#404040] hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full border"
                    style={{
                      backgroundColor: meta.swatch,
                      borderColor: meta.swatchBorder,
                    }}
                  />
                  <span className="text-xs font-medium">{meta.label}</span>
                </span>
                <span
                  className={cn(
                    "font-mono text-[10px]",
                    active ? "text-[#D4D4D4]" : "text-[#949494]"
                  )}
                >
                  {meta.hex}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Slider
          label="Font Size"
          min={16}
          max={28}
          step={1}
          value={settings.fontSizePx}
          displayValue={`${settings.fontSizePx} px`}
          onValueChange={(value) => onUpdate("fontSizePx", value)}
        />
        <Slider
          label="Line Height"
          min={1.4}
          max={2.2}
          step={0.05}
          value={settings.lineHeight}
          displayValue={settings.lineHeight.toFixed(2)}
          onValueChange={(value) => onUpdate("lineHeight", value)}
        />
        <Slider
          label="Letter Spacing"
          min={0}
          max={0.12}
          step={0.01}
          value={settings.letterSpacingEm}
          displayValue={`${settings.letterSpacingEm.toFixed(2)} em`}
          onValueChange={(value) => onUpdate("letterSpacingEm", value)}
        />
        <Slider
          label="Column Width"
          min={55}
          max={75}
          step={1}
          disabled={!isStreamMode}
          description={!isStreamMode ? "Available in Stream mode" : undefined}
          value={settings.columnWidthCh}
          displayValue={`${settings.columnWidthCh} ch`}
          onValueChange={(value) => onUpdate("columnWidthCh", value)}
        />
      </div>

      <Switch
        label="Focus Ruler"
        disabled={!isStreamMode}
        description={
          isStreamMode
            ? "Dims the rest of the screen and highlights the active line under your cursor or ↑ / ↓ keys"
            : "Available in Stream mode"
        }
        checked={settings.focusRulerEnabled}
        onCheckedChange={(checked) => onUpdate("focusRulerEnabled", checked)}
      />
    </div>
  );
}
