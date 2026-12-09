import { NextResponse } from "next/server";
import { decomposeTextLocally } from "@/lib/taskDecomposer";
import type { DecomposeResponse, TaskMicroStep } from "@/lib/types";

interface RawGeminiStep {
  title?: unknown;
  estimatedMinutes?: unknown;
}

const GEMINI_TIMEOUT_MS = 5500;

function normalizeGeminiSteps(raw: unknown): TaskMicroStep[] | null {
  if (!Array.isArray(raw)) return null;

  const valid = raw
    .slice(0, 6)
    .map((item, index): TaskMicroStep | null => {
      if (!item || typeof item !== "object") return null;
      const candidate = item as RawGeminiStep;
      if (typeof candidate.title !== "string" || !candidate.title.trim()) {
        return null;
      }
      const minutesRaw =
        typeof candidate.estimatedMinutes === "number"
          ? candidate.estimatedMinutes
          : 3;

      return {
        id: `gemini-step-${index + 1}`,
        title: candidate.title.trim(),
        estimatedMinutes: Math.min(5, Math.max(2, Math.round(minutesRaw))),
        completed: false,
      };
    })
    .filter((step): step is TaskMicroStep => step !== null);

  return valid.length >= 3 ? valid : null;
}

export async function POST(request: Request) {
  let text = "";

  try {
    const body = (await request.json()) as { text?: unknown };
    if (typeof body.text === "string") {
      text = body.text.trim();
    }
  } catch {
    return NextResponse.json<DecomposeResponse>(
      {
        steps: decomposeTextLocally(""),
        engine: "local-nlp",
        note: "Invalid JSON payload — switched to local NLP engine.",
      },
      { status: 200 }
    );
  }

  if (!text) {
    return NextResponse.json<DecomposeResponse>(
      {
        steps: decomposeTextLocally(""),
        engine: "local-nlp",
        note: "Text is empty — starter micro-steps provided.",
      },
      { status: 200 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json<DecomposeResponse>(
      {
        steps: decomposeTextLocally(text),
        engine: "local-nlp",
        note: "GEMINI_API_KEY not configured — using private local NLP engine.",
      },
      { status: 200 }
    );
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const prompt = [
      "You are an ADHD cognitive accessibility assistant.",
      "Break the following text or task brief into 3 to 6 concrete, tiny, non-overwhelming micro-steps.",
      "Each step must take 2 to 5 minutes, start with a clear action verb, and use the exact same language as the input text.",
      'Return ONLY a JSON array of objects with keys "title" (string, max 95 chars) and "estimatedMinutes" (integer between 2 and 5).',
      "",
      "Input text:",
      text.slice(0, 6000),
    ].join("\n");

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      return NextResponse.json<DecomposeResponse>(
        {
          steps: decomposeTextLocally(text),
          engine: "local-nlp",
          note: `Gemini API returned status ${response.status} — seamlessly switched to local NLP engine.`,
        },
        { status: 200 }
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const rawJsonText =
      payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";

    const parsed = JSON.parse(rawJsonText) as unknown;
    const steps = normalizeGeminiSteps(parsed);

    if (!steps) {
      return NextResponse.json<DecomposeResponse>(
        {
          steps: decomposeTextLocally(text),
          engine: "local-nlp",
          note: "Gemini response failed validation — switched to local NLP engine.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json<DecomposeResponse>(
      {
        steps,
        engine: "gemini",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json<DecomposeResponse>(
      {
        steps: decomposeTextLocally(text),
        engine: "local-nlp",
        note: "Gemini request timed out or failed — switched to local NLP engine.",
      },
      { status: 200 }
    );
  }
}
