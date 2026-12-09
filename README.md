# NeuroEase

**A calm, low-stimulation cognitive accessibility workspace that turns dense text into breathable reading, natural audio, and actionable micro-steps.**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0A0A0A?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0A0A0A?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-15-0A0A0A?style=flat-square&logo=framer&logoColor=white)
![WCAG 2.1 AA](https://img.shields.io/badge/WCAG_2.1-AA_Compliant-FFFFFF?style=flat-square&labelColor=000000)

Built for **Hack4Service: AccessHack** — advancing inclusive digital access in alignment with **UN Sustainable Development Goals**:
- **SDG 3 (Good Health and Well-Being):** Reducing sensory fatigue, eye strain, and executive stress.
- **SDG 4 (Quality Education):** Making dense academic papers, technical documentation, and learning materials cognitively accessible.
- **SDG 10 (Reduced Inequalities):** Empowering neurodivergent users with equal, zero-paywall assistive tooling.

---

## The Problem & Our Solution

### The Problem
Modern digital interfaces and long-form documents are rarely designed for neurodivergent minds:
- **ADHD & Task Paralysis:** Unstructured "walls of text" and complex project briefs overwhelm working memory, triggering executive dysfunction and avoidance.
- **Dyslexia & Visual Crowding:** Tight line spacing, wide columns, and high-glare white backgrounds intensify letter-swapping, halation, and saccadic regressions.
- **Autism & Sensory Overload:** Flashing animations, neon gradients, and sudden audio cues consume cognitive bandwidth before the user can even begin reading.

### Our Solution
**NeuroEase** (codename *LumenFlow*) returns complete sensory and cognitive autonomy to the user. Inside an industrial monochrome shell free of visual noise, users can adapt any text on demand—applying Bionic Reading anchors, isolating one line or two sentences at a time, masking ambient noise with real-time Brown/Pink synthesis, listening via hybrid neural TTS, and breaking overwhelming briefs into calm 2–5 minute micro-steps.

---

## Key Features

### 1. Adaptive Cognitive Reader
- **Zero-Cost Bionic Reading Engine (`src/lib/bionicParser.tsx`):** Pure TypeScript/React parser with **Off / Light / Strong** fixation levels—bolding (`font-weight: 700`) the leading 40–50% of each word while gently dimming the tail to anchor eye tracking without external paid libraries.
- **1-Click English Demo Presets & Live Metrics (`src/components/reader/TextInputArea.tsx`):** Includes *Academic Paper*, *Complex Client Brief*, and *Technical Documentation* chips alongside live word count, sentence count, reading time estimation, and cognitive load scoring (`src/lib/textAnalysis.ts`).
- **Stream Mode + Interactive Focus Ruler (`src/components/reader/StreamReader.tsx`):** Constrains line measure between `55ch` and `75ch` and provides a toggleable **Focus Ruler** that dims the entire screen outside the active reading line—tracking the pointer or stepping smoothly via `↑` / `↓` arrow keys (`Esc` to exit).
- **Chunked Cards Mode (`src/components/reader/ChunkedCardsReader.tsx`):** Splits dense prose into focused 1–2 sentence cards with a top progress bar, keyboard arrow navigation (`←` / `→`), and smooth directional transitions.

### 2. Sensory Customization & Halation Prevention
- **Typography Profiles:** Instant switching between **Sans (`Inter`)**, **Mono (`JetBrains Mono`)**, and locally hosted **Dyslexic (`OpenDyslexic` Regular & Bold in `public/fonts/`)**.
- **Fine-Grained Spacing Controls (`src/components/reader/SensoryControlBar.tsx`):** Sliders for font size (`16px`–`28px`), line height (`1.4`–`2.2`), letter spacing (`0`–`0.12em`), and column width (`55ch`–`75ch`, scoped to Stream Mode).
- **Halation-Safe Color Schemes:** Three reader-scoped surfaces—**Pure Black (`#000000`)**, **Soft Charcoal (`#141414`)** to soften extreme contrast edges, and **Warm Paper (`#F4F1EA`)** with dark ink (`#171614`) to eliminate white-on-black halation for astigmatic and dyslexic readers.

### 3. Multi-Sensory Audio & Hybrid Neural TTS
- **Real-Time Web Audio Noise Synthesizer (`src/hooks/useAudioNoise.ts`, `src/components/tools/NoiseGenerator.tsx`):** Synthesizes **Brown Noise** and **Pink Noise** on the audio thread via `AudioWorklet` (with automatic `ScriptProcessorNode` fallback)—zero heavy MP3 files—presented in an Apple Dynamic Island-inspired controller with a live thin-line waveform visualizer.
- **Hybrid Text-to-Speech (`src/app/api/tts/route.ts`, `src/hooks/useSpeech.ts`, `src/components/tools/SpeechReader.tsx`):**
  - Connects to **ElevenLabs Neural TTS** (`eleven_flash_v2_5`, default voice Rachel `21m00Tcm4TlvDq8ikWAM`, `6000ms` timeout) for natural human-like narration.
  - Uses an **in-memory `URL.createObjectURL` cache** keyed by `rate + text` to prevent duplicate API character usage on replays, with native `HTMLAudioElement` `playbackRate` control (`0.8x` / `1.0x` / `1.25x`) and clean object-URL revocation on unmount.
  - **Smart System Voice Fallback:** When `ELEVENLABS_API_KEY` is absent, rate-limited (`401`/`429`), or offline, seamlessly falls back to `window.speechSynthesis` and selects the highest-ranked natural system voice (`Natural`, `Google US English`, `Microsoft Aria`, `Samantha`, `Daniel`, `Enhanced`, `Premium`) with live sentence highlighting in the reader.

### 4. AI Task Decomposer (`Micro-Steps`)
- **Actionable Checklist (`src/components/reader/TaskBreakdownMode.tsx`):** Transforms complex briefs or articles into 3–6 elementary micro-steps estimated at 2–5 minutes each, complete with accessible completion checkboxes and a calm, non-ticking visual focus progress line (no stressful countdown timers).
- **Gemini AI + Zero-Failure Local NLP Fallback (`src/app/api/decompose/route.ts`, `src/lib/taskDecomposer.ts`):** Uses **Google Gemini API (`gemini-2.5-flash`)** with a `5500ms` Vercel-safe timeout when `GEMINI_API_KEY` is provided, and automatically falls back to a deterministic local NLP clause/action extractor when the key is missing, rate-limited, or offline.

---

## Inclusive Design, Accessibility (WCAG 2.1 AA) & Privacy

- **Low-Stimulation Monochrome System:** Built strictly on `#000000`, `#0A0A0A`, `#141414`, `#171717`, `#FFFFFF`, `#A3A3A3`, and `#949494`—zero purple/blue gradients, zero neon glows, and zero flashing elements.
- **WCAG 2.1 AA Contrast & Semantics:** Verified `>= 4.5:1` text contrast across all surfaces, `>= 3:1` non-text UI boundary contrast, semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`), skip-to-content link, `aria-pressed` / `aria-selected` / `aria-expanded` / `aria-live` states, and high-contrast `:focus-visible` outlines.
- **Full Keyboard Navigation:** Press `?` anywhere outside text inputs (or use the footer button) to open `KeyboardShortcutsModal`—built on the native `<dialog>` top layer (`showModal()`).
- **Vestibular Safety (`prefers-reduced-motion`):** `SplashIntro` (`src/components/brand/SplashIntro.tsx`) respects `prefers-reduced-motion`, offers a **Skip** button (`Esc`), plays once per browser session via `sessionStorage` (replayable via **Replay Intro**), and keeps SSR/hydration unobstructed.
- **Privacy-First Architecture:** All reading adaptation, Web Audio synthesis, and local NLP fallback run entirely in the browser. Preferences are persisted solely in `localStorage` (`neuroease:sensory-settings:v2`) with no user accounts, databases, or analytics tracking.

---

## Tech Stack & Architecture

- **Framework & Language:** Next.js 16 (App Router) · React 19 · TypeScript 5
- **Styling & Motion:** Tailwind CSS v4 · Monochrome CSS Tokens · Framer Motion (`useReducedMotion`) · Lucide React
- **Platform APIs:** Web Audio API (`AudioWorklet`, `AnalyserNode`) · Web Speech API (`speechSynthesis`) · Native `<dialog>` · `localStorage` / `sessionStorage`
- **Optional Cloud AI & Voice:** Google Gemini (`gemini-2.5-flash`) · ElevenLabs (`eleven_flash_v2_5`)

```text
public/
└── fonts/
    ├── OpenDyslexic-Bold.woff2
    └── OpenDyslexic-Regular.woff2
src/
├── app/
│   ├── api/
│   │   ├── decompose/route.ts       # Gemini 2.5 Flash + local NLP fallback (5500ms timeout)
│   │   └── tts/route.ts             # ElevenLabs Flash v2.5 MP3 stream + JSON fallback (6000ms timeout)
│   ├── globals.css                  # Monochrome tokens, OpenDyslexic @font-face, range & dialog styles
│   ├── layout.tsx                   # Root metadata, Inter & JetBrains Mono fonts, skip link
│   └── page.tsx                     # App entry
├── components/
│   ├── brand/                       # NeuroEaseLogo (N+E SVG) & SplashIntro
│   ├── reader/                      # TextInputArea, StreamReader, ChunkedCardsReader, TaskBreakdownMode,
│   │                                # SensoryControlBar, ReaderViewport, BionicText, SpokenHighlightText
│   ├── tools/                       # NoiseGenerator (Dynamic Island) & SpeechReader
│   ├── ui/                          # Button, Card, Slider, Switch, KeyboardShortcutsModal
│   └── NeuroEaseWorkspace.tsx       # Main client workspace & state orchestration
├── hooks/                           # useAudioNoise, useSpeech, useSensorySettings
└── lib/                             # bionicParser.tsx, textAnalysis.ts, taskDecomposer.ts, presets.ts, types.ts
```

---

## Getting Started & Deployment

### Local Development

1. **Clone and install dependencies:**
   ```bash
   git clone https://github.com/daniil170/neuroease-accesshack.git
   cd neuroease-accesshack
   npm install
   ```

2. **Configure optional environment variables (optional):**
   The app works 100% locally without any keys. To enable cloud Gemini decomposition and ElevenLabs neural voices, copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ELEVENLABS_API_KEY=your_elevenlabs_api_key
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Verify lint, type-check, and production build:**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```

### 1-Click Deployment on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdaniil170%2Fneuroease-accesshack)

Or deploy manually from the [Vercel Dashboard](https://vercel.com/new):
1. Import `daniil170/neuroease-accesshack` with **Production Branch** set to `main`.
2. Keep the auto-detected **Next.js** framework preset and default `npm run build` command.
3. *(Optional)* Add `GEMINI_API_KEY` and/or `ELEVENLABS_API_KEY` under **Project Settings → Environment Variables**.
4. Click **Deploy** (or run `npx vercel --prod` from the project root).
