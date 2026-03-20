// MOCK: replace with real ElevenLabs TTS integration
// Requires: ELEVENLABS_API_KEY in .env.local

export async function textToSpeech(text: string): Promise<ArrayBuffer> {
  // MOCK: return empty audio buffer
  // Real implementation will call ElevenLabs TTS API
  console.log("[MOCK] textToSpeech called with:", text.slice(0, 50));
  return new ArrayBuffer(0);
}

export async function getAvailableVoices(): Promise<
  { id: string; name: string }[]
> {
  // MOCK: return placeholder voices
  return [
    { id: "mock-voice-1", name: "Default Voice" },
    { id: "mock-voice-2", name: "Warm Female" },
  ];
}
