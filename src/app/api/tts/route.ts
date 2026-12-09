import { NextResponse } from "next/server";

const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel (calm, natural)
const VOICE_ID_PATTERN = /^[A-Za-z0-9]{10,40}$/;
const ELEVENLABS_TIMEOUT_MS = 6000;

interface TtsFallbackResponse {
  fallback: true;
  reason: string;
}

export async function POST(request: Request) {
  let text = "";
  let voiceId = DEFAULT_VOICE_ID;

  try {
    const body = (await request.json()) as {
      text?: unknown;
      voiceId?: unknown;
    };

    if (typeof body.text === "string") {
      text = body.text.trim();
    }

    if (
      typeof body.voiceId === "string" &&
      VOICE_ID_PATTERN.test(body.voiceId.trim())
    ) {
      voiceId = body.voiceId.trim();
    }
  } catch {
    return NextResponse.json<TtsFallbackResponse>(
      { fallback: true, reason: "invalid_json" },
      { status: 200 }
    );
  }

  if (!text) {
    return NextResponse.json<TtsFallbackResponse>(
      { fallback: true, reason: "empty_text" },
      { status: 200 }
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json<TtsFallbackResponse>(
      { fallback: true, reason: "missing_api_key" },
      { status: 200 }
    );
  }

  try {
    const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      signal: AbortSignal.timeout(ELEVENLABS_TIMEOUT_MS),
      body: JSON.stringify({
        text: text.slice(0, 2500),
        model_id: "eleven_flash_v2_5",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      return NextResponse.json<TtsFallbackResponse>(
        { fallback: true, reason: `elevenlabs_status_${response.status}` },
        { status: 200 }
      );
    }

    const audioBuffer = await response.arrayBuffer();
    if (audioBuffer.byteLength === 0) {
      return NextResponse.json<TtsFallbackResponse>(
        { fallback: true, reason: "empty_audio" },
        { status: 200 }
      );
    }

    return new Response(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json<TtsFallbackResponse>(
      { fallback: true, reason: "timeout_or_network_error" },
      { status: 200 }
    );
  }
}
