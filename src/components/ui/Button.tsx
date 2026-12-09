"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-black border border-white hover:bg-[#E5E5E5] active:bg-[#D4D4D4]",
  secondary:
    "bg-[#171717] text-white border border-[#262626] hover:bg-[#262626] hover:border-[#404040]",
  outline:
    "bg-[#0A0A0A] text-white border border-[#262626] hover:bg-[#171717] hover:border-[#404040]",
  ghost:
    "bg-transparent text-[#A3A3A3] border border-transparent hover:text-white hover:bg-[#171717]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "min-h-11 px-4 py-2.5 text-sm gap-2 rounded-xl",
  lg: "min-h-12 px-5 py-3 text-sm gap-2.5 rounded-xl",
};

/**
 * Accessible monochrome industrial button with generous touch targets and focus rings.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "md",
      type = "button",
      leadingIcon,
      trailingIcon,
      className,
      disabled,
      children,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-colors duration-150 select-none cursor-pointer",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {leadingIcon && (
          <span aria-hidden="true" className="shrink-0 flex items-center">
            {leadingIcon}
          </span>
        )}
        <span>{children}</span>
        {trailingIcon && (
          <span aria-hidden="true" className="shrink-0 flex items-center">
            {trailingIcon}
          </span>
        )}
      </button>
    );
  }
);
