"use client";

import { motion, type Transition } from "framer-motion";
import { cn } from "@/lib/cn";

export interface NeuroEaseLogoProps {
  size?: number;
  strokeWidth?: number;
  animated?: boolean;
  reducedMotion?: boolean;
  showFrame?: boolean;
  className?: string;
  decorative?: boolean;
}

const DRAW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STROKE_SEGMENTS = [
  {
    id: "n-spine",
    d: "M 28 88 V 32 L 60 88 V 32",
    delay: 0,
    duration: 0.72,
  },
  {
    id: "e-top",
    d: "M 60 32 H 92",
    delay: 0.56,
    duration: 0.38,
  },
  {
    id: "e-middle",
    d: "M 60 60 H 84",
    delay: 0.68,
    duration: 0.36,
  },
  {
    id: "e-bottom",
    d: "M 60 88 H 92",
    delay: 0.8,
    duration: 0.4,
  },
] as const;

/**
 * Minimalist geometric N+E vector monogram inspired by Braun and Apple SF Symbols.
 */
export function NeuroEaseLogo({
  size = 40,
  strokeWidth = 5,
  animated = false,
  reducedMotion = false,
  showFrame = false,
  className,
  decorative = false,
}: NeuroEaseLogoProps) {
  const shouldAnimate = animated && !reducedMotion;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 text-white", className)}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Логотип NeuroEase"}
      aria-hidden={decorative ? true : undefined}
    >
      {showFrame &&
        (shouldAnimate ? (
          <motion.rect
            x="10"
            y="10"
            width="100"
            height="100"
            rx="24"
            stroke="#262626"
            strokeWidth={1.5}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: DRAW_EASE }}
          />
        ) : (
          <rect
            x="10"
            y="10"
            width="100"
            height="100"
            rx="24"
            stroke="#262626"
            strokeWidth={1.5}
          />
        ))}

      {STROKE_SEGMENTS.map((segment) => {
        if (!shouldAnimate) {
          return (
            <path
              key={segment.id}
              d={segment.d}
              stroke="currentColor"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        }

        const transition: Transition = {
          duration: segment.duration,
          delay: segment.delay,
          ease: DRAW_EASE,
        };

        return (
          <motion.path
            key={segment.id}
            d={segment.d}
            pathLength={1}
            strokeDasharray="1"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDashoffset: 1, opacity: 0.95 }}
            animate={{ strokeDashoffset: 0, opacity: 1 }}
            transition={transition}
          />
        );
      })}
    </svg>
  );
}
