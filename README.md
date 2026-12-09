# NeuroEase (LumenFlow)

**Cognitive Accessibility Workspace — Built for Hack4Service: AccessHack**

NeuroEase is an inclusive, privacy-first web workspace engineered to reduce cognitive overload for people with **ADHD, Autism Spectrum Condition (ASC), Dyslexia, and sensory processing sensitivities**. Designed with strict industrial monochrome minimalism inspired by Braun, Apple, and Microsoft Fluent Design, NeuroEase strips away neon distractions, visual clutter, and unpredictable motion so users can read, focus, listen, and break down overwhelming tasks calmly.

---

## The Problem

Modern web interfaces and dense documents create severe cognitive friction for neurodivergent readers:
- **Walls of text** trigger working-memory bottlenecks and executive paralysis in ADHD.
- **High-glare, crowded layouts and erratic typography** increase saccadic regressions in Dyslexia.
- **Uncontrolled animations, flashing gradients, and noisy audio** overwhelm sensory-sensitive users on the autism spectrum.

## Our Solution

NeuroEase adapts any pasted document, brief, or article in real time—combining deterministic client-side NLP, Web Audio DSP, Web Speech synthesis, and strict WCAG 2.1 AA ergonomics inside a zero-noise monochrome shell.

---

## Key Accessibility & Cognitive Features

- **Vestibular-Safe Brand Intro (`SplashIntro`)**: Custom geometric `N+E` SVG monogram (`stroke-dashoffset` draw sequence) with instant **Skip** control, `Esc` support, `inert` background isolation, and automatic `prefers-reduced-motion` respect.
- **1-Click English Demo Presets & Live Cognitive Load Metrics**: Test *Academic Paper*, *Complex Client Brief*, and *Technical Documentation* immediately with real-time word count, reading time estimation, and complexity scoring.
- **Zero-Cost Bionic Reading Engine (`src/lib/bionicParser.tsx`)**: Highlights the leading 40–50% fixation characters of every word (`Off` / `Light` / `Strong`) with muted word tails for smoother eye tracking.
- **Dual Reading Modes + Focus Ruler**:
  - **Stream Mode**: Adjustable column measure (`55ch`–`75ch`) and an interactive **Focus Ruler** that dims the rest of the screen except the active line under the cursor or `↑` / `↓` arrow keys.
  - **Chunked Cards Mode**: Breaks dense text into calm 1–2 sentence cards with a top progress bar and `←` / `→` keyboard navigation.
- **Sensory Control Bar (`localStorage`-persisted)**:
  - Typography profiles: **Sans (Inter)**, **Mono (JetBrains Mono)**, and locally hosted **Dyslexic (OpenDyslexic)**.
  - Fine-grained sliders for font size (`16px`–`28px`), line height (`1.4`–`2.2`), and letter spacing (`0`–`0.12em`).
  - Reader-scoped color schemes: **Pure Black** (`#000000`), **Soft Charcoal** (`#141414`), and **Warm Paper** (`#F4F1EA` with dark ink).
- **Real-Time Web Audio Noise Masking (`useAudioNoise`)**: Synthesizes **Brown Noise** and **Pink Noise** on the audio thread via `AudioWorklet` (with `ScriptProcessorNode` fallback) inside an Apple Dynamic Island-style controller with a live thin-line waveform visualizer—zero MP3 assets required.
- **Sentence-Synchronized Web Speech (`useSpeech`)**: Native `window.speechSynthesis` playback for either the active card or full text, `0.8x` / `1.0x` / `1.25x` speeds, and live sentence highlighting inside the reader.
- **Task Breakdown Mode (`Micro-Steps` + `/api/decompose`)**: Converts dense briefs into 3–6 actionable 2–5 minute micro-steps with checkboxes and a calm, non-ticking visual focus progress line. Uses Google Gemini API when `GEMINI_API_KEY` is configured and seamlessly falls back to a private local NLP decomposer otherwise.
- **Full Keyboard Accessibility**: Native `<dialog>` **Keyboard Shortcuts Modal** (`?`), `aria-pressed` / `aria-expanded` / `role="tablist"` semantics, skip-to-content link, and >= 4.5:1 WCAG 2.1 AA contrast ratios.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + Monochrome CSS Design Tokens
- **Motion & Icons**: Framer Motion (`useReducedMotion`) + Lucide React
- **Browser APIs**: Web Audio API (`AudioWorklet`), Web Speech API (`speechSynthesis`), Native `<dialog>` Top Layer, `localStorage`
- **Optional AI**: Google Gemini API (`gemini-2.5-flash`) with deterministic local NLP fallback

---

## Architecture

```text
src/
├── app/
│   ├── api/decompose/    # POST /api/decompose (Gemini AI + seamless local NLP fallback)
│   ├── globals.css       # Monochrome tokens, OpenDyslexic @font-face, range & dialog styles
│   ├── layout.tsx        # Semantic landmarks, skip link, Inter & JetBrains Mono fonts
│   └── page.tsx          # Entry route
├── components/
│   ├── brand/            # Geometric N+E SVG logo & SplashIntro
│   ├── reader/           # TextInputArea, StreamReader, ChunkedCardsReader, TaskBreakdownMode, SensoryControlBar
│   ├── tools/            # Dynamic Island NoiseGenerator & SpeechReader
│   └── ui/               # Accessible Button, Slider, Switch, Card, KeyboardShortcutsModal
├── hooks/                # useAudioNoise, useSpeech, useSensorySettings
└── lib/                  # bionicParser.tsx, textAnalysis.ts, taskDecomposer.ts, presets.ts, types.ts
```

---

## Local Setup

### 1. Install & Configure

```bash
git clone https://github.com/daniil170/neuroease-accesshack.git
cd neuroease-accesshack
npm install
```

Optional: copy `.env.example` to `.env.local` if you want Gemini-powered task decomposition (otherwise the built-in local NLP engine runs automatically):

```bash
cp .env.example .env.local
# Add GEMINI_API_KEY=your_key_here
```

### 2. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 3. Verify Quality & Production Build

```bash
npm run lint
npx tsc --noEmit
npm run build
```

---

## Deploying to Vercel

1. Push your branches (`main`, `develop`) to GitHub.
2. Import the `daniil170/neuroease-accesshack` repository in [Vercel](https://vercel.com/new).
3. Framework Preset: **Next.js** (auto-detected).
4. Optional Environment Variable: add `GEMINI_API_KEY` in **Project Settings → Environment Variables**.
5. Click **Deploy** — or deploy directly from the terminal with `npx vercel --prod`.
