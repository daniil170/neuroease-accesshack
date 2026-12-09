"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_SENSORY_SETTINGS } from "@/lib/presets";
import type { SensoryPreset, SensorySettings } from "@/lib/types";

const STORAGE_KEY = "neuroease:sensory-settings:v2";
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedSnapshot: SensorySettings = DEFAULT_SENSORY_SETTINGS;

function readStoredSettings(): SensorySettings {
  if (typeof window === "undefined") {
    return DEFAULT_SENSORY_SETTINGS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = DEFAULT_SENSORY_SETTINGS;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<SensorySettings>;
    cachedSnapshot = {
      ...DEFAULT_SENSORY_SETTINGS,
      ...parsed,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_SENSORY_SETTINGS;
  }
}

function writeStoredSettings(next: SensorySettings): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    listeners.forEach((listener) => listener());
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getServerSnapshot(): SensorySettings {
  return DEFAULT_SENSORY_SETTINGS;
}

/**
 * Manages persisted cognitive and sensory reader settings with SSR-safe hydration.
 */
export function useSensorySettings() {
  const settings = useSyncExternalStore(
    subscribe,
    readStoredSettings,
    getServerSnapshot
  );

  const updateSetting = useCallback(
    <K extends keyof SensorySettings>(key: K, value: SensorySettings[K]) => {
      const current = readStoredSettings();
      writeStoredSettings({
        ...current,
        [key]: value,
      });
    },
    []
  );

  const applyPreset = useCallback((preset: SensoryPreset) => {
    const current = readStoredSettings();
    writeStoredSettings({
      ...current,
      ...preset.settings,
    });
  }, []);

  const resetSettings = useCallback(() => {
    writeStoredSettings(DEFAULT_SENSORY_SETTINGS);
  }, []);

  return {
    settings,
    updateSetting,
    applyPreset,
    resetSettings,
  };
}
