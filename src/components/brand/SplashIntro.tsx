"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { NeuroEaseLogo } from "./NeuroEaseLogo";
import { Button } from "@/components/ui";

export interface SplashIntroProps {
  isVisible: boolean;
  onComplete: () => void;
}

const EXIT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Full-screen monochrome intro sequence drawing the N+E logo via stroke-dashoffset.
 * Supports Esc/button skip and respects prefers-reduced-motion for vestibular safety.
 */
export function SplashIntro({ isVisible, onComplete }: SplashIntroProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<"drawing" | "scaling">("drawing");
  const skipButtonRef = useRef<HTMLButtonElement | null>(null);
  const completedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!isVisible) {
      completedRef.current = false;
      return;
    }

    completedRef.current = false;

    const resetPhaseId = window.setTimeout(() => {
      setPhase("drawing");
    }, 0);

    if (prefersReducedMotion) {
      const staticTimer = window.setTimeout(() => {
        finishIntro();
      }, 650);

      return () => {
        window.clearTimeout(resetPhaseId);
        window.clearTimeout(staticTimer);
      };
    }

    const scaleTimer = window.setTimeout(() => {
      setPhase("scaling");
    }, 1220);

    const exitTimer = window.setTimeout(() => {
      finishIntro();
    }, 1680);

    return () => {
      window.clearTimeout(resetPhaseId);
      window.clearTimeout(scaleTimer);
      window.clearTimeout(exitTimer);
    };
  }, [finishIntro, isVisible, prefersReducedMotion]);

  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finishIntro();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [finishIntro, isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Вступительная заставка NeuroEase"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0.15 : 0.35,
              ease: EXIT_EASE,
            },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black px-6 py-10"
        >
          <div aria-hidden="true" className="h-11" />

          <motion.div
            className="flex flex-col items-center gap-6"
            initial={{ scale: 1, opacity: 1 }}
            animate={
              prefersReducedMotion
                ? { scale: 1, opacity: 1 }
                : phase === "scaling"
                  ? { scale: 0.86, opacity: 0 }
                  : { scale: 1, opacity: 1 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : { duration: 0.44, ease: EXIT_EASE }
            }
          >
            <NeuroEaseLogo
              size={112}
              strokeWidth={4.5}
              animated
              reducedMotion={prefersReducedMotion}
              showFrame
              decorative
            />

            <motion.div
              className="flex flex-col items-center gap-1.5 text-center"
              initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { delay: 0.55, duration: 0.45, ease: EXIT_EASE }
              }
            >
              <span className="text-sm font-semibold tracking-[0.22em] uppercase text-white">
                NeuroEase
              </span>
              <span className="text-xs tracking-[0.06em] text-[#A3A3A3]">
                Когнитивное пространство без визуального шума
              </span>
            </motion.div>
          </motion.div>

          <div className="flex flex-col items-center gap-3">
            <Button
              ref={skipButtonRef}
              variant="outline"
              size="md"
              onClick={finishIntro}
              aria-label="Пропустить вступительную анимацию"
              className="border-[#262626] bg-[#0A0A0A] text-white hover:border-[#404040]"
            >
              <span>Пропустить</span>
              <kbd className="ml-2 rounded border border-[#262626] bg-black px-1.5 py-0.5 font-mono text-[11px] text-[#A3A3A3]">
                Esc
              </kbd>
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
