import type {
  DemoTextPreset,
  ReaderSensoryTheme,
  SensoryPreset,
  SensorySettings,
} from "./types";

export const DEFAULT_SENSORY_SETTINGS: SensorySettings = {
  theme: "void",
  fontProfile: "sans",
  bionicIntensity: "light",
  fontSizePx: 18,
  lineHeight: 1.75,
  letterSpacingEm: 0.01,
  columnWidthCh: 65,
  readerMode: "stream",
  focusRulerEnabled: false,
};

export const READER_THEME_META: Record<
  ReaderSensoryTheme,
  { label: string; hex: string; description: string; swatch: string; swatchBorder: string }
> = {
  void: {
    label: "Pure Black",
    hex: "#000000",
    description: "Maximum OLED contrast without visual glare",
    swatch: "#000000",
    swatchBorder: "#404040",
  },
  charcoal: {
    label: "Soft Charcoal",
    hex: "#141414",
    description: "Soft dark surface to ease harsh contrast boundaries",
    swatch: "#141414",
    swatchBorder: "#404040",
  },
  paper: {
    label: "Warm Paper",
    hex: "#F4F1EA",
    description: "Matte warm paper with dark ink to reduce visual stress",
    swatch: "#F4F1EA",
    swatchBorder: "#B8B0A0",
  },
};

export const DEMO_TEXT_PRESETS: DemoTextPreset[] = [
  {
    id: "academic-paper",
    label: "Academic Paper",
    tag: "Neuroscience",
    text: `Neurocognitive investigations into executive dysfunction demonstrate that sustained visuospatial attention relies on reciprocal synchronization between the dorsolateral prefrontal cortex and posterior parietal networks. When dense orthographic layouts present prolonged uninterrupted text blocks without typographic anchors, saccadic regressions increase disproportionately among individuals with developmental dyslexia and attention-deficit phenotypes.

Empirical interventions utilizing graded lexical fixation cues, calibrated inter-line spacing, and luminance-attenuated reading surfaces consistently mitigate working-memory bottlenecks during prolonged semantic decoding tasks. By constraining horizontal line measure between fifty-five and seventy-five characters, the visual system minimizes peripheral crowding and preserves comprehension fidelity across cognitively demanding scientific literature.`,
  },
  {
    id: "complex-client-brief",
    label: "Complex Client Brief",
    tag: "Wall of Text",
    text: `Hey team, quick urgent follow-up from this morning's stakeholder sync before Q3 freeze: we need the onboarding dashboard redesigned so enterprise admins can invite external auditors with scoped read-only permissions while keeping legacy SSO tokens valid for 14 days during migration, and legal also flagged that every exportable CSV must strip PII unless the user holds the compliance-officer role in Okta, plus marketing wants the empty state updated with interactive walkthrough cards before Friday's demo while mobile web still needs keyboard-only navigation fixed in the sidebar drawer and telemetry events must fire via the new batching endpoint rather than synchronous beacons so we don't block route transitions—please confirm which parts fit into Sprint 18 and flag any blockers with the billing microservice by 4 PM today.`,
  },
  {
    id: "technical-documentation",
    label: "Technical Documentation",
    tag: "Setup Guide",
    text: `To configure zero-downtime TLS certificate rotation across edge gateway nodes, first provision an isolated service account with read-only access to the Secrets Vault namespace and bind the workload identity annotation inside your cluster manifest. Next, set the renewal threshold to 72 hours prior to expiration in gateway.config.yaml and enable atomic symlink swapping so active HTTP/3 connections complete cleanly before worker processes reload certificates.

Verify rotation readiness by running the dry-run validation command against the staging ingress controller. Confirm that the health probe returns status 200 on /internal/tls-status, monitor the certificate_expiry_seconds metric for at least two scrape intervals, and only then promote the configuration rollout to production availability zones.`,
  },
];

export const SENSORY_PRESETS: SensoryPreset[] = [
  {
    id: "adhd-focus",
    name: "ADHD Focus",
    audience: "ADHD",
    description: "Strong Bionic anchors, 60ch column measure, and chunked cards.",
    settings: {
      theme: "void",
      fontProfile: "sans",
      bionicIntensity: "strong",
      columnWidthCh: 60,
      lineHeight: 1.7,
      readerMode: "cards",
    },
  },
  {
    id: "dyslexia-comfort",
    name: "Dyslexia Comfort",
    audience: "Dyslexia",
    description: "OpenDyslexic typeface, Warm Paper (#F4F1EA), and generous spacing.",
    settings: {
      theme: "paper",
      fontProfile: "dyslexic",
      bionicIntensity: "light",
      fontSizePx: 20,
      lineHeight: 1.95,
      letterSpacingEm: 0.04,
      readerMode: "stream",
    },
  },
  {
    id: "sensory-calm",
    name: "Sensory Calm",
    audience: "Autism / Sensory",
    description: "Soft Charcoal (#141414), calm typography, and Focus Ruler.",
    settings: {
      theme: "charcoal",
      fontProfile: "sans",
      bionicIntensity: "off",
      fontSizePx: 18,
      lineHeight: 1.85,
      letterSpacingEm: 0.02,
      readerMode: "stream",
      focusRulerEnabled: true,
    },
  },
];
