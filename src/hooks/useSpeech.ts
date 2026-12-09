"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { splitSentences } from "@/lib/textAnalysis";
import type { SpeechEngine, SpeechSpeed } from "@/lib/types";

const MAX_CACHE_ENTRIES = 20;

const VOICE_PRIORITY_KEYWORDS = [
  "natural",
  "google us english",
  "google ",
  "microsoft aria",
  "samantha",
  "daniel",
  "enhanced",
  "premium",
] as const;

function subscribeNoop(): () => void {
  return () => {};
}

function getHybridSpeechSupport(): boolean {
  if (typeof window === "undefined") return false;
  return "Audio" in window || "speechSynthesis" in window;
}

/**
 * Selects the highest-quality natural or neural system voice available in the browser.
 */
function pickBestSystemVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: string
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const normalizedLang = targetLang.toLowerCase();
  const langPrefix = normalizedLang.split("-")[0];

  const langMatches = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith(langPrefix)
  );
  const candidates = langMatches.length > 0 ? langMatches : voices;

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;

  for (const voice of candidates) {
    const nameLower = voice.name.toLowerCase();
    const voiceLangLower = voice.lang.toLowerCase();
    let score = 0;

    if (voiceLangLower === normalizedLang) score += 100;
    else if (voiceLangLower.startsWith(langPrefix)) score += 50;

    for (let i = 0; i < VOICE_PRIORITY_KEYWORDS.length; i += 1) {
      if (nameLower.includes(VOICE_PRIORITY_KEYWORDS[i])) {
        score += 80 - i * 8;
        break;
      }
    }

    if (!voice.localService) {
      score += 10;
    }

    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  return bestVoice;
}

function resolveSentenceIndexByProgress(
  sentences: string[],
  ratio: number
): number {
  if (sentences.length <= 1) return 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  const lengths = sentences.map((s) => Math.max(1, s.length));
  const totalChars = lengths.reduce((sum, len) => sum + len, 0);
  const targetOffset = clamped * totalChars;

  let running = 0;
  for (let i = 0; i < lengths.length; i += 1) {
    running += lengths[i];
    if (targetOffset <= running) {
      return i;
    }
  }
  return sentences.length - 1;
}

/**
 * Hybrid Text-to-Speech hook combining ElevenLabs neural synthesis (/api/tts)
 * with in-memory object-URL caching and smart browser SpeechSynthesis fallback.
 */
export function useSpeech() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getHybridSpeechSupport,
    () => false
  );

  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRateState] = useState<SpeechSpeed>(1.0);
  const [engine, setEngine] = useState<SpeechEngine>(null);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(
    null
  );
  const [activeSentenceText, setActiveSentenceText] = useState<string | null>(
    null
  );
  const [totalSentences, setTotalSentences] = useState(0);

  const cacheRef = useRef<Map<string, string>>(new Map());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const queueRef = useRef<string[]>([]);
  const langRef = useRef<string>("en-US");
  const rateRef = useRef<SpeechSpeed>(1.0);
  const engineRef = useRef<SpeechEngine>(null);
  const sessionIdRef = useRef(0);
  const currentIndexRef = useRef(0);

  const clearAudioElement = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.onplay = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audioRef.current = null;
  }, []);

  const resetPlaybackState = useCallback(
    (preserveEngine = false) => {
      setLoading(false);
      setSpeaking(false);
      setPaused(false);
      setActiveSentenceIndex(null);
      setActiveSentenceText(null);
      setTotalSentences(0);
      if (!preserveEngine) {
        engineRef.current = null;
        setEngine(null);
      }
      queueRef.current = [];
      currentIndexRef.current = 0;
    },
    []
  );

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    fetchAbortRef.current?.abort();
    fetchAbortRef.current = null;
    clearAudioElement();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    resetPlaybackState(false);
  }, [clearAudioElement, resetPlaybackState]);

  const startSystemSpeech = useCallback(
    (sentences: string[], lang: string, sessionId: number, startIdx = 0) => {
      if (
        typeof window === "undefined" ||
        !("speechSynthesis" in window) ||
        sessionId !== sessionIdRef.current
      ) {
        resetPlaybackState(false);
        return;
      }

      window.speechSynthesis.cancel();
      engineRef.current = "system";
      setEngine("system");
      setLoading(false);

      const voices = window.speechSynthesis.getVoices();
      const chosenVoice = pickBestSystemVoice(voices, lang);

      const dispatchNext = (index: number) => {
        if (sessionId !== sessionIdRef.current) return;

        if (index >= sentences.length) {
          resetPlaybackState(true);
          return;
        }

        const sentence = sentences[index];
        currentIndexRef.current = index;

        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = lang;
        utterance.rate = rateRef.current;
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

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
          resetPlaybackState(true);
        };

        window.speechSynthesis.speak(utterance);
      };

      setTotalSentences(sentences.length);
      setSpeaking(true);
      setPaused(false);
      setActiveSentenceIndex(startIdx);
      setActiveSentenceText(sentences[startIdx] ?? null);

      dispatchNext(startIdx);
    },
    [resetPlaybackState]
  );

  const playAudioUrl = useCallback(
    (
      objectUrl: string,
      sentences: string[],
      lang: string,
      sessionId: number
    ) => {
      if (sessionId !== sessionIdRef.current) return;

      clearAudioElement();

      const audio = new Audio(objectUrl);
      audio.playbackRate = rateRef.current;
      audioRef.current = audio;

      engineRef.current = "elevenlabs";
      setEngine("elevenlabs");
      setLoading(false);
      setTotalSentences(sentences.length);
      setActiveSentenceIndex(0);
      setActiveSentenceText(sentences[0] ?? null);

      audio.onplay = () => {
        if (sessionId !== sessionIdRef.current) return;
        setSpeaking(true);
        setPaused(false);
      };

      audio.ontimeupdate = () => {
        if (sessionId !== sessionIdRef.current) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          const ratio = audio.currentTime / audio.duration;
          const idx = resolveSentenceIndexByProgress(sentences, ratio);
          currentIndexRef.current = idx;
          setActiveSentenceIndex(idx);
          setActiveSentenceText(sentences[idx] ?? null);
        }
      };

      audio.onended = () => {
        if (sessionId !== sessionIdRef.current) return;
        clearAudioElement();
        resetPlaybackState(true);
      };

      audio.onerror = () => {
        if (sessionId !== sessionIdRef.current) return;
        clearAudioElement();
        startSystemSpeech(sentences, lang, sessionId, 0);
      };

      void audio.play().catch(() => {
        if (sessionId !== sessionIdRef.current) return;
        clearAudioElement();
        startSystemSpeech(sentences, lang, sessionId, 0);
      });
    },
    [clearAudioElement, resetPlaybackState, startSystemSpeech]
  );

  const speak = useCallback(
    (text: string, lang?: string) => {
      const normalizedText = text.trim();
      if (!supported || !normalizedText) return;

      sessionIdRef.current += 1;
      const sessionId = sessionIdRef.current;

      fetchAbortRef.current?.abort();
      fetchAbortRef.current = null;
      clearAudioElement();

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      const sentences = splitSentences(normalizedText);
      if (sentences.length === 0) {
        resetPlaybackState(false);
        return;
      }

      const resolvedLang =
        lang ?? (/[\u0400-\u04FF]/.test(normalizedText) ? "ru-RU" : "en-US");

      queueRef.current = sentences;
      langRef.current = resolvedLang;
      currentIndexRef.current = 0;

      const cacheKey = `${rateRef.current}::${normalizedText}`;
      const cachedUrl = cacheRef.current.get(cacheKey);
      if (cachedUrl) {
        playAudioUrl(cachedUrl, sentences, resolvedLang, sessionId);
        return;
      }

      const controller = new AbortController();
      fetchAbortRef.current = controller;
      setLoading(true);
      setSpeaking(false);
      setPaused(false);
      setTotalSentences(sentences.length);
      setActiveSentenceIndex(0);
      setActiveSentenceText(sentences[0] ?? null);

      void (async () => {
        try {
          const response = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: normalizedText }),
            signal: controller.signal,
          });

          if (sessionId !== sessionIdRef.current || controller.signal.aborted) {
            return;
          }

          const contentType = response.headers.get("content-type") ?? "";
          if (!response.ok || !contentType.includes("audio/mpeg")) {
            startSystemSpeech(sentences, resolvedLang, sessionId, 0);
            return;
          }

          const blob = await response.blob();
          if (sessionId !== sessionIdRef.current || controller.signal.aborted) {
            return;
          }

          if (blob.size === 0) {
            startSystemSpeech(sentences, resolvedLang, sessionId, 0);
            return;
          }

          const objectUrl = URL.createObjectURL(blob);

          if (cacheRef.current.size >= MAX_CACHE_ENTRIES) {
            const oldestKey = cacheRef.current.keys().next().value;
            if (oldestKey !== undefined) {
              const oldestUrl = cacheRef.current.get(oldestKey);
              cacheRef.current.delete(oldestKey);
              if (oldestUrl && audioRef.current?.src !== oldestUrl) {
                URL.revokeObjectURL(oldestUrl);
              }
            }
          }

          cacheRef.current.set(cacheKey, objectUrl);
          playAudioUrl(objectUrl, sentences, resolvedLang, sessionId);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          if (sessionId !== sessionIdRef.current) return;
          startSystemSpeech(sentences, resolvedLang, sessionId, 0);
        }
      })();
    },
    [
      clearAudioElement,
      playAudioUrl,
      resetPlaybackState,
      startSystemSpeech,
      supported,
    ]
  );

  const togglePause = useCallback(() => {
    if (!supported || !speaking) return;

    if (engineRef.current === "elevenlabs" && audioRef.current) {
      if (paused) {
        void audioRef.current.play();
        setPaused(false);
      } else {
        audioRef.current.pause();
        setPaused(true);
      }
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (paused) {
        window.speechSynthesis.resume();
        setPaused(false);
      } else {
        window.speechSynthesis.pause();
        setPaused(true);
      }
    }
  }, [paused, speaking, supported]);

  const setRate = useCallback(
    (nextRate: SpeechSpeed) => {
      rateRef.current = nextRate;
      setRateState(nextRate);

      if (
        engineRef.current === "elevenlabs" &&
        audioRef.current &&
        speaking
      ) {
        audioRef.current.playbackRate = nextRate;
        return;
      }

      if (
        engineRef.current === "system" &&
        speaking &&
        queueRef.current.length > 0
      ) {
        sessionIdRef.current += 1;
        const sessionId = sessionIdRef.current;
        const resumeIndex = currentIndexRef.current;
        startSystemSpeech(
          queueRef.current,
          langRef.current,
          sessionId,
          resumeIndex
        );
      }
    },
    [speaking, startSystemSpeech]
  );

  useEffect(() => {
    const cacheMap = cacheRef.current;
    return () => {
      sessionIdRef.current += 1;
      fetchAbortRef.current?.abort();
      clearAudioElement();

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }

      cacheMap.forEach((url) => URL.revokeObjectURL(url));
      cacheMap.clear();
    };
  }, [clearAudioElement]);

  return {
    supported,
    loading,
    speaking,
    paused,
    rate,
    engine,
    activeSentenceIndex,
    activeSentenceText,
    totalSentences,
    setRate,
    speak,
    togglePause,
    stop,
  };
}
