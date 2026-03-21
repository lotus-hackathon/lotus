"use client";

import { useEffect, useState } from "react";
import { VoiceCloner } from "@/components/voice-cloner";

const STORAGE_KEY = "echoes-eleven-voice-id";

type VoiceOption = { id: string; name: string };

interface VoiceSelectorProps {
  voiceId: string | null;
  onVoiceIdChange: (id: string | null) => void;
}

export function VoiceSelector({
  voiceId,
  onVoiceIdChange,
}: VoiceSelectorProps) {
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [apiConfigured, setApiConfigured] = useState(false);
  const [customId, setCustomId] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [showCloner, setShowCloner] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) onVoiceIdChange(saved);
    } catch {
      /* ignore */
    }
    setHydrated(true);
    // Intentionally once on mount — parent setter is stable (useState).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchVoices() {
    try {
      const res = await fetch("/api/voices");
      const data = (await res.json()) as {
        voices?: VoiceOption[];
        configured?: boolean;
      };
      setVoices(data.voices ?? []);
      setApiConfigured(Boolean(data.configured));
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    fetchVoices();
  }, []);

  useEffect(() => {
    if (!voiceId) {
      setCustomId("");
      return;
    }
    const inLibrary = voices.some((v) => v.id === voiceId);
    setCustomId(inLibrary ? "" : voiceId);
  }, [voiceId, voices]);

  function persist(id: string | null) {
    onVoiceIdChange(id);
    try {
      if (id) localStorage.setItem(STORAGE_KEY, id);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  function applyCustom() {
    const t = customId.trim();
    persist(t || null);
  }

  function handleCloned(newId: string, name: string) {
    // Merge into the voice list so it appears in the dropdown
    setVoices((prev) =>
      prev.some((v) => v.id === newId)
        ? prev
        : [...prev, { id: newId, name }]
    );
    persist(newId);
    setShowCloner(false);
  }

  if (!hydrated) {
    return (
      <div className="text-[11px] text-muted" aria-hidden>
        Voice…
      </div>
    );
  }

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-xs">
        <span className="text-[10px] font-medium uppercase tracking-wide text-muted">
          Persona voice (ElevenLabs)
        </span>

        {!apiConfigured && (
          <p className="text-[11px] leading-snug text-muted">
            Add <code className="text-[10px]">ELEVENLABS_API_KEY</code> to
            enable natural speech. Without it, Listen falls back to your browser
            voice.
          </p>
        )}

        {apiConfigured && voices.length > 0 && (
          <select
            value={
              voices.some((v) => v.id === voiceId) ? (voiceId ?? "") : ""
            }
            onChange={(e) => persist(e.target.value || null)}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:border-accent focus:outline-none"
            aria-label="Voice library"
          >
            <option value="">Default (.env voice ID if set)</option>
            {voices.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        )}

        <div className="flex gap-1.5">
          <input
            type="text"
            value={customId}
            onChange={(e) => setCustomId(e.target.value)}
            onBlur={applyCustom}
            onKeyDown={(e) => e.key === "Enter" && applyCustom()}
            placeholder="Paste voice ID directly"
            className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
            aria-label="Custom ElevenLabs voice ID"
          />
          <button
            type="button"
            onClick={applyCustom}
            className="shrink-0 rounded-md border border-border px-2 py-1.5 text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
          >
            Use
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCloner(true)}
          className="flex items-center gap-1 self-start text-[11px] text-accent transition-opacity hover:opacity-70"
        >
          <MicSmallIcon />
          Clone your voice
        </button>
      </div>

      {showCloner && (
        <VoiceCloner
          onClose={() => setShowCloner(false)}
          onCloned={handleCloned}
        />
      )}
    </>
  );
}

function MicSmallIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M9 22h6" />
    </svg>
  );
}
