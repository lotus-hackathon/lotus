"use client";

import { useEffect, useRef, useState } from "react";

interface VoiceButtonProps {
  text: string;
  /** When set, sent to /api/tts; otherwise server uses ELEVENLABS_VOICE_ID */
  voiceId?: string | null;
}

export function VoiceButton({ text, voiceId }: VoiceButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cleanup = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  useEffect(() => () => cleanup(), []);

  async function handlePlay() {
    if (isPlaying) {
      cleanup();
      return;
    }

    if (!text.trim()) return;

    cleanup();
    setIsPlaying(true);

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voiceId: voiceId?.trim() || undefined,
        }),
        signal: ac.signal,
      });

      const ct = res.headers.get("content-type") ?? "";

      if (res.ok && ct.includes("audio")) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => cleanup();
        audio.onerror = () => {
          cleanup();
          playBrowserFallback();
        };
        await audio.play();
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }

    cleanup();
    playBrowserFallback();
  }

  function playBrowserFallback() {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 1;
    setIsPlaying(true);
    utterance.onend = () => cleanup();
    utterance.onerror = () => cleanup();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      className="mt-1.5 flex items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
      title={isPlaying ? "Stop" : "Listen with ElevenLabs (browser fallback if unavailable)"}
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
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}
