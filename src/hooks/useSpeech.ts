"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { splitSentences } from "@/lib/textAnalysis";
import type { SpeechSpeed } from "@/lib/types";

function subscribeNoop(): () => void {
  return () => {};
}

function getSpeechSupport(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Web Speech API controller with sentence-by-sentence playback,
 * real-time active sentence tracking, and 0.8x / 1.0x / 1.25x speed presets.
 */
export function useSpeech() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSupport,
    () => false
  );

  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRateState] = useState<SpeechSpeed>(1.0);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(
    null
  );
  const [activeSentenceText, setActiveSentenceText] = useState<string | null>(
    null
  );
  const [totalSentences, setTotalSentences] = useState(0);

  const queueRef = useRef<string[]>([]);
  const langRef = useRef<string>("en-US");
  const rateRef = useRef<SpeechSpeed>(1.0);
  const sessionIdRef = useRef(0);
  const currentIndexRef = useRef<number>(0);

  const resetPlaybackState = useCallback(() => {
    setSpeaking(false);
    setPaused(false);
    setActiveSentenceIndex(null);
    setActiveSentenceText(null);
    setTotalSentences(0);
    queueRef.current = [];
    currentIndexRef.current = 0;
  }, []);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    resetPlaybackState();
  }, [resetPlaybackState]);

  const speakSentenceAt = useCallback(
    (startIndex: number, sessionId: number) => {
      const dispatchNext = (index: number) => {
        if (!supported || sessionId !== sessionIdRef.current) return;

        const sentences = queueRef.current;
        if (index >= sentences.length) {
          resetPlaybackState();
          return;
        }

        const sentence = sentences[index];
        currentIndexRef.current = index;

        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = langRef.current;
        utterance.rate = rateRef.current;

        utterance.onstart = () => {
          if (sessionId !== sessionIdRef.current) return;
          setSpeaking(true);
          setPaused(false);
          setActiveSentenceIndex(index);
          setActiveSentenceText(sentence);
        };

        utterance.onend = () => {
          if (sessionId !== sessionIdRef.current) return;
          dispatchNext(index + 1);
        };

        utterance.onerror = () => {
          if (sessionId !== sessionIdRef.current) return;
          resetPlaybackState();
        };

        window.speechSynthesis.speak(utterance);
      };

      dispatchNext(startIndex);
    },
    [resetPlaybackState, supported]
  );

  const speak = useCallback(
    (text: string, lang?: string) => {
      if (!supported || !text.trim()) return;

      sessionIdRef.current += 1;
      const sessionId = sessionIdRef.current;
      window.speechSynthesis.cancel();

      const sentences = splitSentences(text);
      if (sentences.length === 0) {
        resetPlaybackState();
        return;
      }

      const resolvedLang =
        lang ?? (/[\u0400-\u04FF]/.test(text) ? "ru-RU" : "en-US");

      queueRef.current = sentences;
      langRef.current = resolvedLang;
      setTotalSentences(sentences.length);
      setSpeaking(true);
      setPaused(false);
      setActiveSentenceIndex(0);
      setActiveSentenceText(sentences[0]);

      speakSentenceAt(0, sessionId);
    },
    [resetPlaybackState, speakSentenceAt, supported]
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

  const setRate = useCallback(
    (nextRate: SpeechSpeed) => {
      rateRef.current = nextRate;
      setRateState(nextRate);

      if (supported && speaking && queueRef.current.length > 0) {
        sessionIdRef.current += 1;
        const sessionId = sessionIdRef.current;
        const resumeIndex = currentIndexRef.current;
        window.speechSynthesis.cancel();
        setPaused(false);
        speakSentenceAt(resumeIndex, sessionId);
      }
    },
    [speaking, speakSentenceAt, supported]
  );

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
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
    activeSentenceIndex,
    activeSentenceText,
    totalSentences,
    setRate,
    speak,
    togglePause,
    stop,
  };
}
