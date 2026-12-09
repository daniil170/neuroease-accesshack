"use client";

import { Play, Pause, Square } from "lucide-react";
import { useSpeech } from "@/hooks";
import { SAMPLE_READING_PARAGRAPHS } from "@/lib/presets";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Slider,
} from "@/components/ui";

export interface SpeechReaderProps {
  text?: string;
}

/**
 * Monochrome Web Speech API text-to-speech controller with tempo calibration.
 */
export function SpeechReader({
  text = SAMPLE_READING_PARAGRAPHS.join(" "),
}: SpeechReaderProps) {
  const { supported, speaking, paused, rate, setRate, speak, togglePause, stop } =
    useSpeech();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Озвучивание (Web Speech)</CardTitle>
        <CardDescription>
          Голосовое сопровождение текста со спокойной настройкой темпа речи
        </CardDescription>
      </CardHeader>

      <div className="flex flex-col gap-4">
        <Slider
          label="Темп речи"
          min={0.7}
          max={1.5}
          step={0.05}
          value={rate}
          displayValue={`${rate.toFixed(2)}×`}
          disabled={!supported}
          onValueChange={setRate}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={!supported}
            leadingIcon={<Play className="h-3.5 w-3.5" />}
            onClick={() => speak(text)}
          >
            {speaking ? "Заново" : "Озвучить"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={!supported || !speaking}
            leadingIcon={<Pause className="h-3.5 w-3.5" />}
            onClick={togglePause}
          >
            {paused ? "Продолжить" : "Пауза"}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={!supported || !speaking}
            leadingIcon={<Square className="h-3.5 w-3.5" />}
            onClick={stop}
          >
            Стоп
          </Button>
        </div>

        {!supported && (
          <p className="text-xs text-[#A3A3A3]">
            Web Speech API недоступен в текущей среде браузера.
          </p>
        )}
      </div>
    </Card>
  );
}
