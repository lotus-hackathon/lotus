import { NextResponse } from "next/server";
import {
  defaultVoiceId,
  isElevenLabsConfigured,
  synthesizeSpeech,
} from "@/lib/elevenlabs";

type Body = { text?: string; voiceId?: string };

export async function POST(request: Request) {
  if (!isElevenLabsConfigured()) {
    return NextResponse.json(
      { error: "ELEVENLABS_API_KEY is not configured" },
      { status: 503 }
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text : "";
  const voiceId =
    (typeof body.voiceId === "string" && body.voiceId.trim()) ||
    defaultVoiceId();

  if (!voiceId) {
    return NextResponse.json(
      {
        error:
          "No voice selected. Pick a voice in chat settings or set ELEVENLABS_VOICE_ID in .env.local (use your cloned voice ID from ElevenLabs).",
      },
      { status: 400 }
    );
  }

  if (!text.trim()) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }

  try {
    const audio = await synthesizeSpeech(text, voiceId);
    return new NextResponse(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "TTS failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
