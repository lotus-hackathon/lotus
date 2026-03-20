"use client";

import { useState } from "react";

interface VoiceButtonProps {
  text: string;
}

export function VoiceButton({ text }: VoiceButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  function handlePlay() {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    // MOCK: using browser SpeechSynthesis as fallback
    // Replace with ElevenLabs TTS when API key is available
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      onClick={handlePlay}
      className="mt-1.5 flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
      title={isPlaying ? "Stop" : "Listen"}
    >
      {isPlaying ? (
        <>
          <StopIcon />
          Stop
        </>
      ) : (
        <>
          <SpeakerIcon />
          Listen
        </>
      )}
    </button>
  );
}

function SpeakerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}
