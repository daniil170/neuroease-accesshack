"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useAudioNoise } from "@/hooks";
import type { NoiseColor } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Button, Card, CardDescription, CardHeader, CardTitle, Slider } from "@/components/ui";

const NOISE_OPTIONS: Array<{ value: NoiseColor; label: string; hint: string }> = [
  {
    value: "brown",
    label: "Коричневый шум",
    hint: "Глубокий низкочастотный спектр для блокировки резких звуков",
  },
  {
    value: "pink",
    label: "Розовый шум",
    hint: "Сбалансированный мягкий спектр для ровной концентрации",
  },
];

/**
 * Web Audio API ambient noise generator for masking sensory audio distractions.
 */
export function NoiseGenerator() {
  const { isPlaying, noiseColor, volume, toggle, setNoiseColor, setVolume } =
    useAudioNoise();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Аудиомаскинг (Web Audio)</CardTitle>
            <CardDescription>
              Синтез коричневого и розового шума без сетевых запросов
            </CardDescription>
          </div>
          <Button
            variant={isPlaying ? "primary" : "outline"}
            size="sm"
            aria-pressed={isPlaying}
            leadingIcon={
              isPlaying ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )
            }
            onClick={toggle}
          >
            {isPlaying ? "Остановить" : "Включить"}
          </Button>
        </div>
      </CardHeader>

      <div className="flex flex-col gap-4">
        <div
          role="group"
          aria-label="Спектр маскирующего шума"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
        >
          {NOISE_OPTIONS.map((option) => {
            const active = noiseColor === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setNoiseColor(option.value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors duration-150 cursor-pointer",
                  active
                    ? "border-white bg-[#171717] text-white"
                    : "border-[#262626] bg-black text-[#A3A3A3] hover:border-[#404040] hover:text-white"
                )}
              >
                <span className="text-xs font-medium">{option.label}</span>
                <span className="text-[11px] leading-snug opacity-80">
                  {option.hint}
                </span>
              </button>
            );
          })}
        </div>

        <Slider
          label="Громкость фона"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          displayValue={`${Math.round(volume * 100)}%`}
          onValueChange={setVolume}
        />
      </div>
    </Card>
  );
}
