import { NextResponse } from "next/server";
import { isElevenLabsConfigured, listVoices } from "@/lib/elevenlabs";

export async function GET() {
  if (!isElevenLabsConfigured()) {
    return NextResponse.json({ voices: [], configured: false });
  }

  try {
    const voices = await listVoices();
    return NextResponse.json({
      configured: true,
      voices: voices.map((v) => ({ id: v.voice_id, name: v.name })),
    });
  } catch {
    return NextResponse.json(
      { voices: [], configured: true, error: "Failed to list voices" },
      { status: 200 }
    );
  }
}
