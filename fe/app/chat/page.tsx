"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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

const STORAGE_PREFIX = "echoes-chat-";

function chatStorageKey(age: number) {
  return `${STORAGE_PREFIX}${age}`;
}

function loadMessages(age: number): EnrichedMessage[] {
  try {
    const raw = sessionStorage.getItem(chatStorageKey(age));
    if (!raw) return [];
    return JSON.parse(raw) as EnrichedMessage[];
  } catch {
    return [];
  }
}

function saveMessages(age: number, messages: EnrichedMessage[]) {
  try {
    sessionStorage.setItem(chatStorageKey(age), JSON.stringify(messages));
  } catch { /* quota exceeded — ignore */ }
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
  const [hydrated, setHydrated] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = getSuggestedQuestions(targetAge, 3);

  // Restore messages from sessionStorage on mount / age change
  useEffect(() => {
    const restored = loadMessages(targetAge);
    setMessages(restored);
    setHydrated(true);
  }, [targetAge]);

  // Persist messages on every change (after hydration)
  const persistMessages = useCallback((msgs: EnrichedMessage[]) => {
    setMessages(msgs);
    saveMessages(targetAge, msgs);
  }, [targetAge]);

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
    return () => { cancelled = true; };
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
    persistMessages(nextThread);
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
      const errMsg: EnrichedMessage = {
        role: "assistant",
        content: data.error ?? "Something went wrong. Check OPENAI_API_KEY and try again.",
        timestamp: new Date().toISOString(),
      };
      persistMessages([...nextThread, errMsg]);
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

    persistMessages([...nextThread, assistantMessage]);
    setIsLoading(false);
  }

  function handleClear() {
    persistMessages([]);
  }

  const relevantCount = persona?.sourceMemoryIds.length ?? 0;

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <div className="chat-header px-4 py-3">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(167,139,250,0.5)]" />
              Simulated persona
            </div>
            <h1 className="text-base font-semibold text-foreground">
              You at age <span className="text-accent">{targetAge}</span>
            </h1>
            <p className="text-xs text-muted">
              {persona
                ? `Based on ${relevantCount} diary entries · Confidence-grounded`
                : personaError ?? "Loading…"}
            </p>
          </div>
          <div className="flex items-start gap-3">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="mt-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-muted transition-colors hover:border-red-400/30 hover:text-red-400"
              >
                Clear
              </button>
            )}
            <VoiceSelector voiceId={voiceId} onVoiceIdChange={setVoiceId} />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {personaError && (
            <div className="glass-card p-4 text-sm text-muted">
              {personaError}
            </div>
          )}

          {hydrated && messages.length === 0 && !personaError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="py-10 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="text-lg font-medium text-foreground/60">
                Start a conversation with your past self
              </p>
              <p className="mt-2 text-sm text-muted">
                Try one of these questions:
              </p>
              <div className="mt-5 flex flex-col items-center gap-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={!persona || isLoading}
                    onClick={() => handleSend(q)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-foreground/65 transition-all hover:border-accent/30 hover:bg-white/[0.06] hover:text-foreground disabled:opacity-40"
                  >
                    &ldquo;{q}&rdquo;
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence mode="popLayout">
            {messages.map((msg, i) => (
              <ChatMessage
                key={`${msg.timestamp}-${i}`}
                message={msg}
                voiceId={voiceId}
                speechText={msg.speechText}
                confidence={msg.confidence}
                basedOnMemories={msg.basedOnMemories}
                reasoningNote={msg.reasoningNote}
                index={i}
              />
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="chat-bubble-assistant px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: "0ms" }} />
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: "150ms" }} />
                    <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: "300ms" }} />
                  </span>
                  <span className="text-muted">Reflecting...</span>
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="chat-footer px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <ChatInput onSend={handleSend} disabled={isLoading || !persona} suggestions={suggestedQuestions} />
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
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
            Loading chat…
          </span>
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
