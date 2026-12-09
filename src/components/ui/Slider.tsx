"use client";

import { useId, type CSSProperties, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  displayValue?: string;
  description?: string;
  onValueChange: (value: number) => void;
}

/**
 * Accessible native range slider styled in strict monochrome with live ARIA value readout.
 */
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  displayValue,
  description,
  onValueChange,
  id: providedId,
  className,
  disabled,
  ...props
}: SliderProps) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const descriptionId = description ? `${inputId}-desc` : undefined;

  const sliderStyle = {
    "--attr-min": min,
    "--attr-max": max,
    "--control-value": value,
  } as CSSProperties;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-white cursor-pointer"
        >
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-[#A3A3A3]">
          {displayValue ?? value}
        </span>
      </div>

      {description && (
        <p id={descriptionId} className="text-xs text-[#A3A3A3]">
          {description}
        </p>
      )}

      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-describedby={descriptionId}
        aria-valuetext={displayValue ?? String(value)}
        style={sliderStyle}
        onChange={(event) => onValueChange(Number(event.target.value))}
        className="ne-range"
        {...props}
      />
    </div>
  );
}
