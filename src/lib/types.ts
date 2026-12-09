export type ReaderSensoryTheme = "void" | "charcoal" | "paper";

export type FontProfile = "sans" | "mono" | "dyslexic";

export type ReaderMode = "stream" | "cards" | "breakdown";

export type BionicIntensity = "off" | "light" | "strong";

export type CognitiveLoadLevel = "low" | "moderate" | "high";

export type NoiseColor = "brown" | "pink";

export type NoiseMode = "off" | NoiseColor;

export type SpeechSpeed = 0.8 | 1.0 | 1.25;

export type SpeechScope = "card" | "all";

export type SpeechEngine = "elevenlabs" | "system" | null;

export type DecompositionEngine = "gemini" | "local-nlp";

export interface SensorySettings {
  theme: ReaderSensoryTheme;
  fontProfile: FontProfile;
  bionicIntensity: BionicIntensity;
  fontSizePx: number; // 16 to 28
  lineHeight: number; // 1.4 to 2.2
  letterSpacingEm: number; // 0 to 0.12
  columnWidthCh: number; // 55 to 75
  readerMode: ReaderMode;
  focusRulerEnabled: boolean;
}

export interface DemoTextPreset {
  id: string;
  label: string;
  tag: string;
  text: string;
}

export interface SensoryPreset {
  id: string;
  name: string;
  audience: string;
  description: string;
  settings: Partial<SensorySettings>;
}

export interface BionicToken {
  id: string;
  lead: string;
  tail: string;
  isWord: boolean;
}

export interface TextMetrics {
  wordCount: number;
  sentenceCount: number;
  estimatedMinutes: number;
  readingTimeLabel: string;
  cognitiveLoad: CognitiveLoadLevel;
  cognitiveLoadLabel: string;
  avgWordsPerSentence: number;
  avgWordLength: number;
}

export interface SpeechState {
  supported: boolean;
  loading: boolean;
  speaking: boolean;
  paused: boolean;
  rate: SpeechSpeed;
  engine: SpeechEngine;
  activeSentenceIndex: number | null;
  activeSentenceText: string | null;
  totalSentences: number;
}

export interface TaskMicroStep {
  id: string;
  title: string;
  estimatedMinutes: number; // 2 to 5 minutes
  completed: boolean;
}

export interface DecomposeResponse {
  steps: TaskMicroStep[];
  engine: DecompositionEngine;
  note?: string;
}
