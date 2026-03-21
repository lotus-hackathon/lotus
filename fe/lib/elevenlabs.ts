const API_BASE = "https://api.elevenlabs.io/v1";

const MAX_TTS_CHARS = 2500;

export function isElevenLabsConfigured(): boolean {
  return Boolean(process.env.ELEVENLABS_API_KEY?.trim());
}

export function defaultVoiceId(): string | undefined {
  const v = process.env.ELEVENLABS_VOICE_ID?.trim();
  return v || undefined;
}

export function ttsModelId(): string {
  return process.env.ELEVENLABS_MODEL_ID?.trim() || "eleven_multilingual_v2";
}

export async function synthesizeSpeech(
  text: string,
  voiceId: string
): Promise<ArrayBuffer> {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) {
    throw new Error("ELEVENLABS_API_KEY is not set");
  }

  const trimmed = text.trim().slice(0, MAX_TTS_CHARS);
  if (!trimmed) {
    throw new Error("No text to speak");
  }

  const res = await fetch(`${API_BASE}/text-to-speech/${encodeURIComponent(voiceId)}`, {
    method: "POST",
    headers: {
      "xi-api-key": key,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text: trimmed,
      model_id: ttsModelId(),
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(errBody || `ElevenLabs HTTP ${res.status}`);
  }

  return res.arrayBuffer();
}

export type ElevenLabsVoice = { voice_id: string; name: string };

export async function listVoices(): Promise<ElevenLabsVoice[]> {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) {
    return [];
  }

  const res = await fetch(`${API_BASE}/voices`, {
    headers: { "xi-api-key": key },
  });

  if (!res.ok) {
    return [];
  }

  const data = (await res.json()) as { voices?: ElevenLabsVoice[] };
  const raw = data.voices ?? [];
  return raw.map((v) => ({
    voice_id: v.voice_id,
    name: v.name || v.voice_id,
  }));
}
