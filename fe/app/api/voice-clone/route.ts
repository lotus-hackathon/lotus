import { NextResponse } from "next/server";

const ELEVEN_API = "https://api.elevenlabs.io/v1";

// ElevenLabs voice cloning requires at least one audio file.
// Typical minimum: ~1 minute of clear speech. More = better quality.
export const maxDuration = 60;

export async function POST(request: Request) {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) {
    return NextResponse.json(
      { error: "ELEVENLABS_API_KEY is not configured on this server" },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const name = formData.get("name");
  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json(
      { error: "name is required" },
      { status: 400 }
    );
  }

  const files = formData.getAll("files") as File[];
  if (files.length === 0) {
    return NextResponse.json(
      { error: "At least one audio file is required" },
      { status: 400 }
    );
  }

  // Proxy to ElevenLabs — forward files as-is
  const elevenForm = new FormData();
  elevenForm.append("name", name.trim());
  for (const file of files) {
    elevenForm.append("files", file);
  }

  try {
    const res = await fetch(`${ELEVEN_API}/voices/add`, {
      method: "POST",
      headers: { "xi-api-key": key },
      body: elevenForm,
    });

    type ElevenError = { detail?: string | { message?: string; status?: string } };
    const data = (await res.json().catch(() => ({}))) as
      | { voice_id: string }
      | ElevenError;

    if (!res.ok) {
      const err = data as ElevenError;
      const detail =
        typeof err.detail === "string"
          ? err.detail
          : err.detail?.message ?? `ElevenLabs error ${res.status}`;
      const hint =
        res.status === 422
          ? " (Audio may be too short — record at least 1 minute of clear speech.)"
          : res.status === 401
            ? " (Check your ELEVENLABS_API_KEY.)"
            : "";
      return NextResponse.json(
        { error: detail + hint },
        { status: res.status < 600 ? res.status : 502 }
      );
    }

    const ok = data as { voice_id?: string };
    if (!ok.voice_id) {
      return NextResponse.json(
        { error: "ElevenLabs did not return a voice_id" },
        { status: 502 }
      );
    }

    return NextResponse.json({ voiceId: ok.voice_id, name: name.trim() });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Voice clone request failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
