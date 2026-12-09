"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

function subscribeNoop(): () => void {
  return () => {};
}

function getSpeechSupport(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Provides controlled Web Speech API playback with adjustable speaking rate.
 */
export function useSpeech() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSupport,
    () => false
  );
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, lang?: string) => {
      if (!supported || !text.trim()) return;
      window.speechSynthesis.cancel();

      const resolvedLang =
        lang ?? (/[\u0400-\u04FF]/.test(text) ? "ru-RU" : "en-US");

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = resolvedLang;
      utterance.rate = rate;
      utterance.onstart = () => {
        setSpeaking(true);
        setPaused(false);
      };
      utterance.onend = () => {
        setSpeaking(false);
        setPaused(false);
      };
      utterance.onerror = () => {
        setSpeaking(false);
        setPaused(false);
      };

      window.speechSynthesis.speak(utterance);
    },
    [rate, supported]
  );

  const togglePause = useCallback(() => {
    if (!supported || !speaking) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  }, [paused, speaking, supported]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    supported,
    speaking,
    paused,
    rate,
    setRate,
    speak,
    togglePause,
    stop,
  };
}
