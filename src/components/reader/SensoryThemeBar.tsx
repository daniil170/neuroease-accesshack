"use client";

import { READER_THEME_META } from "@/lib/presets";
import type { ReaderSensoryTheme, SensorySettings } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Slider, Switch } from "@/components/ui";

export interface SensoryThemeBarProps {
  settings: SensorySettings;
  onUpdate: <K extends keyof SensorySettings>(
    key: K,
    value: SensorySettings[K]
  ) => void;
}

const THEME_KEYS: ReaderSensoryTheme[] = ["void", "graphite", "paper"];

/**
 * Sensory calibration bar controlling reader surface palette, OpenDyslexic font, and Bionic Reading.
 */
export function SensoryThemeBar({
  settings,
  onUpdate,
}: SensoryThemeBarProps) {
  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#A3A3A3] mb-1">
          Сенсорная палитра ридера
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                  "flex items-center gap-3 rounded-xl border px-3.5 py-2.5 min-h-11 text-left transition-colors duration-150 cursor-pointer",
                  active
                    ? "border-white bg-[#171717] text-white"
                    : "border-[#262626] bg-[#0A0A0A] text-[#A3A3A3] hover:border-[#404040] hover:text-white"
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full border"
                  style={{
                    backgroundColor: meta.swatch,
                    borderColor: meta.swatchBorder,
                  }}
                />
                <span className="text-xs font-medium">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Switch
          label="Шрифт OpenDyslexic"
          description="Утяжелённые основания букв для снижения зрительной путаницы"
          checked={settings.fontProfile === "dyslexic"}
          onCheckedChange={(checked) =>
            onUpdate("fontProfile", checked ? "dyslexic" : "sans")
          }
        />

        <Switch
          label="Bionic Reading"
          description="Выделение начальных фиксаций слова для ускорения фокуса"
          checked={settings.bionicEnabled}
          onCheckedChange={(checked) => onUpdate("bionicEnabled", checked)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        <Slider
          label="Размер шрифта"
          min={1}
          max={1.5}
          step={0.05}
          value={settings.fontSizeRem}
          displayValue={`${Math.round(settings.fontSizeRem * 16)} px`}
          onValueChange={(value) => onUpdate("fontSizeRem", value)}
        />
        <Slider
          label="Межстрочный интервал"
          min={1.4}
          max={2.2}
          step={0.05}
          value={settings.lineHeight}
          displayValue={settings.lineHeight.toFixed(2)}
          onValueChange={(value) => onUpdate("lineHeight", value)}
        />
      </div>
    </div>
  );
}
