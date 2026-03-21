"use client";

import { useState } from "react";
import type { Message } from "@/types";
import { VoiceButton } from "@/components/voice-button";

interface ChatMessageProps {
  message: Message;
  voiceId?: string | null;
  speechText?: string;
  confidence?: "high" | "medium" | "inferred";
  basedOnMemories?: number[];
  reasoningNote?: string;
}

const confidenceConfig = {
  high: { label: "Grounded", color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
  medium: { label: "Partially grounded", color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  inferred: { label: "Inferred", color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
};

export function ChatMessage({
  message,
  voiceId,
  speechText,
  confidence,
  basedOnMemories,
  reasoningNote,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const [showMeta, setShowMeta] = useState(false);

  const conf = confidence ? confidenceConfig[confidence] : null;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[80%]">
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-accent text-background rounded-br-md"
              : "bg-surface border border-border text-foreground/90 rounded-bl-md"
          }`}
        >
          {message.content}
        </div>

        {!isUser && (
          <div className="mt-1 flex items-center gap-2 flex-wrap">
            <VoiceButton text={speechText ?? message.content} voiceId={voiceId} />

            {conf && (
              <button
                type="button"
                onClick={() => setShowMeta((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors ${conf.bg} ${conf.border} ${conf.color} hover:opacity-80`}
              >
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${conf.color === "text-emerald-400" ? "bg-emerald-400" : conf.color === "text-amber-400" ? "bg-amber-400" : "bg-blue-400"}`} />
                {conf.label}
              </button>
            )}
          </div>
        )}

        {!isUser && showMeta && (confidence || reasoningNote || (basedOnMemories && basedOnMemories.length > 0)) && (
          <div className="mt-1.5 rounded-lg border border-border/60 bg-surface/60 px-3 py-2 text-[11px] text-muted space-y-1">
            {reasoningNote && <p>{reasoningNote}</p>}
            {basedOnMemories && basedOnMemories.length > 0 && (
              <p>Memory ages: {basedOnMemories.join(", ")}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
