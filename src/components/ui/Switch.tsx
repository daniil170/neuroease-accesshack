"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

export interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * Accessible binary switch combining native checkbox semantics, ARIA switch role, and crisp monochrome states.
 */
export function Switch({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  id: providedId,
  className,
}: SwitchProps) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const descriptionId = description ? `${inputId}-desc` : undefined;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 rounded-xl border border-[#262626] bg-[#0A0A0A] px-4 py-3 min-h-14",
        disabled && "opacity-45",
        className
      )}
    >
      <div className="flex flex-col gap-0.5 pr-2">
        <label
          htmlFor={inputId}
          className={cn(
            "text-sm font-medium text-white",
            disabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-xs text-[#A3A3A3] leading-snug">
            {description}
          </p>
        )}
      </div>

      <label
        htmlFor={inputId}
        className={cn(
          "relative inline-flex shrink-0 items-center p-1 -m-1",
          disabled ? "cursor-not-allowed" : "cursor-pointer"
        )}
      >
        <input
          id={inputId}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          aria-checked={checked}
          aria-describedby={descriptionId}
          onChange={(event) => onCheckedChange(event.target.checked)}
          className="peer sr-only"
          {...({ switch: "" } as Record<string, string>)}
        />
        <span
          aria-hidden="true"
          className={cn(
            "relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-150",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-white peer-focus-visible:outline-offset-3",
            checked
              ? "border-white bg-white"
              : "border-[#595959] bg-[#171717]"
          )}
        >
          <span
            className={cn(
              "inline-block h-5 w-5 rounded-full transition-transform duration-150",
              checked
                ? "translate-x-5.5 bg-black"
                : "translate-x-0.5 bg-[#A3A3A3]"
            )}
          />
        </span>
      </label>
    </div>
  );
}
