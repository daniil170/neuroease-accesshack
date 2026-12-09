import type { ReaderSensoryTheme, SensoryPreset, SensorySettings } from "./types";

export const DEFAULT_SENSORY_SETTINGS: SensorySettings = {
  theme: "void",
  fontProfile: "sans",
  bionicEnabled: true,
  bionicIntensity: 0.45,
  fontSizeRem: 1.125,
  lineHeight: 1.75,
  letterSpacingEm: 0.01,
  readerMode: "scroll",
  reducedMotionOverride: false,
};

export const READER_THEME_META: Record<
  ReaderSensoryTheme,
  { label: string; description: string; swatch: string; swatchBorder: string }
> = {
  void: {
    label: "Чистый чёрный",
    description: "Максимальный контраст OLED без бликов (#000000)",
    swatch: "#000000",
    swatchBorder: "#404040",
  },
  graphite: {
    label: "Графит",
    description: "Мягкий тёмный фон для снижения резкости (#0A0A0A)",
    swatch: "#0A0A0A",
    swatchBorder: "#404040",
  },
  paper: {
    label: "Тёплая бумага",
    description: "Матовый бумажный оттенок для комфорта глаз (#F5F2EB)",
    swatch: "#F5F2EB",
    swatchBorder: "#B8B0A0",
  },
};

export const SENSORY_PRESETS: SensoryPreset[] = [
  {
    id: "adhd-focus",
    name: "СДВГ-фокус",
    audience: "СДВГ",
    description: "Bionic-выделение опорных частей слов и карточная подача.",
    settings: {
      theme: "void",
      fontProfile: "sans",
      bionicEnabled: true,
      bionicIntensity: 0.5,
      lineHeight: 1.7,
      readerMode: "cards",
    },
  },
  {
    id: "dyslexia-comfort",
    name: "Дислексия-комфорт",
    audience: "Дислексия",
    description: "Шрифт OpenDyslexic, тёплая бумага и увеличенный интерлиньяж.",
    settings: {
      theme: "paper",
      fontProfile: "dyslexic",
      bionicEnabled: false,
      fontSizeRem: 1.25,
      lineHeight: 1.95,
      letterSpacingEm: 0.04,
      readerMode: "scroll",
    },
  },
  {
    id: "sensory-calm",
    name: "Сенсорный покой",
    audience: "РАС / сенсорная нагрузка",
    description: "Графитовая поверхность, минимум визуальных акцентов и движения.",
    settings: {
      theme: "graphite",
      fontProfile: "sans",
      bionicEnabled: false,
      fontSizeRem: 1.125,
      lineHeight: 1.85,
      letterSpacingEm: 0.02,
      reducedMotionOverride: true,
      readerMode: "scroll",
    },
  },
];

export const SAMPLE_READING_PARAGRAPHS: string[] = [
  "Когнитивная доступность — это не упрощение смысла, а устранение лишнего визуального шума между человеком и информацией.",
  "Когда интерфейс не соревнуется за внимание яркими градиентами и навязчивой анимацией, мозг тратит ресурс на понимание текста, а не на фильтрацию раздражителей.",
  "Вы можете переключать шрифт OpenDyslexic, регулировать глубину Bionic-якорей и выбирать мягкую бумажную тему прямо внутри области чтения.",
];
