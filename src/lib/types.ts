export type ReaderSensoryTheme = "void" | "graphite" | "paper";

export type FontProfile = "sans" | "dyslexic";

export type ReaderMode = "scroll" | "cards";

export type NoiseColor = "brown" | "pink";

export interface SensorySettings {
  theme: ReaderSensoryTheme;
  fontProfile: FontProfile;
  bionicEnabled: boolean;
  bionicIntensity: number; // 0.3 to 0.65
  fontSizeRem: number; // 1.0 to 1.65
  lineHeight: number; // 1.4 to 2.2
  letterSpacingEm: number; // 0 to 0.12
  readerMode: ReaderMode;
  reducedMotionOverride: boolean;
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

export interface SpeechState {
  supported: boolean;
  speaking: boolean;
  paused: boolean;
  rate: number;
  pitch: number;
}

export interface TaskMicroStep {
  id: string;
  title: string;
  estimatedMinutes: number;
  completed: boolean;
}
