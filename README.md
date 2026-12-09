# NeuroEase (LumenFlow)

**Cognitive Accessibility Workspace for Hack4Service: AccessHack**

NeuroEase is an assistive web workspace designed for neurodivergent users—including individuals with ADHD, Autism Spectrum Condition, Dyslexia, and sensory processing sensitivities. Built on industrial monochrome minimalism (inspired by Braun, Apple, Samsung One UI, and Microsoft Fluent Design), NeuroEase removes visual noise, neon clutter, and cognitive overload so users can read, focus, and decompose tasks calmly.

---

## Core Design Principles

- **Strict Monochrome System**: Pure `#000000` canvas, `#0A0A0A` elevated surfaces, `#FFFFFF` high-contrast foregrounds, and neutral gray hairlines (`#171717`, `#262626`, `#A3A3A3`) with zero neon gradients or visual distractions.
- **Sensory-Safe Reader Themes**: Optional low-glare reading surfaces inside the reader viewport (e.g., Warm Paper `#F5F2EB`) alongside dark high-contrast modes.
- **Dyslexia-Friendly Typography**: Paired system neo-grotesque (`Inter` / `-apple-system`) with locally hosted **OpenDyslexic** (`Regular` & `Bold`) for optional high-legibility reading.
- **Vestibular & Keyboard Accessibility**: Full WCAG-aligned focus rings (`:focus-visible`), native semantic controls (`<input type="range">`, `<input type="checkbox" switch>` / `role="switch"`), `Esc` skip controls, and first-class `prefers-reduced-motion` support.

---

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS v4 + CSS Design Tokens
- **Motion**: Framer Motion (with `prefers-reduced-motion` orchestration)
- **Icons**: Lucide React

---

## Project Architecture

```text
src/
├── app/                  # App Router pages, layout, global styles & tokens
├── components/
│   ├── brand/            # Geometric N/E vector logo & SplashIntro sequence
│   ├── ui/               # Accessible atomic primitives (Button, Slider, Switch, Card)
│   ├── reader/           # Cognitive reader modules (Bionic Reading, Card mode, Sensory presets)
│   └── tools/            # Web Audio noise generator, Web Speech TTS, Task Decomposer
├── hooks/                # Custom hooks (useAudioNoise, useSpeech, useSensorySettings)
└── lib/                  # Pure utilities, text parsers, TypeScript types & presets
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20`
- npm `>= 10`

### Installation & Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

---

## Git Workflow

- `main` — stable baseline
- `develop` — active integration branch
- `feat/*` — feature branches (e.g., `feat/design-system-and-splash`)
