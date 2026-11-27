import { NextResponse } from "next/server";
import { MAX_CLONE_FILES } from "@/components/media-upload-policy";
import { UploadError, readUploadForm, readValidatedMedia, validateFields, validateMediaSizes } from "../_media/upload";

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
    formData = await readUploadForm(request);
    validateFields(formData, ["name", "files"], ["files"]);
  } catch (error) {
    if (error instanceof UploadError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Could not read upload." }, { status: 400 });
  }

  const name = formData.get("name");
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return NextResponse.json(
      { error: "name is required and must be 100 characters or fewer" },
      { status: 400 }
    );
  }

  const files = formData.getAll("files");
  if (files.length === 0 || files.length > MAX_CLONE_FILES || !files.every((file): file is File => file instanceof File)) {
    return NextResponse.json(
      { error: `Upload 1–${MAX_CLONE_FILES} audio files.` },
      { status: 400 }
    );
  }

  try {
    validateMediaSizes(files);
    const elevenForm = new FormData();
    elevenForm.append("name", name.trim());
    for (const file of files) {
      const { bytes, format, mime } = await readValidatedMedia(file, "clone");
      elevenForm.append("files", new Blob([new Uint8Array(bytes)], { type: mime }), `sample-${elevenForm.getAll("files").length + 1}.${format}`);
    }
    const res = await fetch(`${ELEVEN_API}/voices/add`, {
      method: "POST",
      headers: { "xi-api-key": key },
      body: elevenForm,
      signal: AbortSignal.timeout(45_000),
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
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ error: "Voice clone request failed or timed out. Please try again." }, { status: 502 });
  }
}
