"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { VoiceSelector } from "@/components/voice-selector";
import { getSuggestedQuestions } from "@/data/demo-questions";
import type { Message, Persona } from "@/types";

interface EnrichedMessage extends Message {
  speechText?: string;
  confidence?: "high" | "medium" | "inferred";
  basedOnMemories?: number[];
  reasoningNote?: string;
}

function ChatPageInner() {
  const searchParams = useSearchParams();
  const ageRaw = searchParams.get("age");
  const targetAge = (() => {
    const n = ageRaw ? parseInt(ageRaw, 10) : 22;
    return Number.isFinite(n) ? n : 22;
  })();

  const [messages, setMessages] = useState<EnrichedMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [personaError, setPersonaError] = useState<string | null>(null);
  const [voiceId, setVoiceId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = getSuggestedQuestions(targetAge, 3);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPersonaError(null);
      const res = await fetch(
        `/api/persona?targetAge=${encodeURIComponent(String(targetAge))}`
      );
      if (cancelled) return;
      if (res.ok) {
        setPersona((await res.json()) as Persona);
      } else {
        setPersona(null);
        setPersonaError(
          res.status === 404
            ? "No persona for this age yet. Open Persona and select this age to generate one."
            : "Could not load persona."
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [targetAge]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function handleSend(text: string) {
    if (!persona) return;

    const userMessage: EnrichedMessage = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextThread = [...messages, userMessage];
    setMessages(nextThread);
    setIsLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetAge,
        messages: nextThread.map((m) => ({ role: m.role, content: m.content })),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      displayText?: string;
      speechText?: string;
      confidence?: "high" | "medium" | "inferred";
      basedOnMemories?: number[];
      reasoningNote?: string;
      content?: string;
      error?: string;
    };

    if (!res.ok) {
      const assistantMessage: EnrichedMessage = {
        role: "assistant",
        content:
          data.error ??
          "Something went wrong. Check OPENAI_API_KEY and try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages([...nextThread, assistantMessage]);
      setIsLoading(false);
      return;
    }

    const assistantMessage: EnrichedMessage = {
      role: "assistant",
      content: data.displayText ?? data.content ?? "",
      timestamp: new Date().toISOString(),
      speechText: data.speechText,
      confidence: data.confidence,
      basedOnMemories: data.basedOnMemories,
      reasoningNote: data.reasoningNote,
    };

    setMessages([...nextThread, assistantMessage]);
    setIsLoading(false);
  }

  const relevantCount = persona?.sourceMemoryIds.length ?? 0;

  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-border bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-accent">
              You at age {targetAge}
            </h1>
            <p className="text-xs text-muted">
              {persona
                ? `Based on ${relevantCount} memories · Simulated persona`
                : personaError ?? "Loading…"}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              GPT-4o chat · ElevenLabs for Listen · Confidence-grounded responses
            </p>
          </div>
          <VoiceSelector voiceId={voiceId} onVoiceIdChange={setVoiceId} />
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {personaError && (
            <p className="rounded-lg border border-border bg-surface p-3 text-sm text-muted">
              {personaError}
            </p>
          )}
          {messages.length === 0 && !personaError && (
            <div className="py-12 text-center">
              <p className="text-lg font-medium text-foreground/60">
                Start a conversation with your past self
              </p>
              <p className="mt-2 text-sm text-muted">
                Try one of these questions:
              </p>
              <div className="mt-4 flex flex-col items-center gap-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={!persona || isLoading}
                    onClick={() => handleSend(q)}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-sm text-foreground/70 transition-all hover:border-accent/30 hover:text-foreground disabled:opacity-40"
                  >
                    &ldquo;{q}&rdquo;
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <ChatMessage
              key={`${msg.timestamp}-${i}`}
              message={msg}
              voiceId={voiceId}
              speechText={msg.speechText}
              confidence={msg.confidence}
              basedOnMemories={msg.basedOnMemories}
              reasoningNote={msg.reasoningNote}
            />
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-2.5 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                  Reflecting...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border bg-surface px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <ChatInput
            onSend={handleSend}
            disabled={isLoading || !persona}
          />
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center text-sm text-muted">
          Loading chat…
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
