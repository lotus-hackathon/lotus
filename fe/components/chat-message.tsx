"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Message } from "@/types";
import { VoiceButton } from "@/components/voice-button";

interface ChatMessageProps {
  message: Message;
  voiceId?: string | null;
  speechText?: string;
  confidence?: "high" | "medium" | "inferred";
  basedOnMemories?: number[];
  reasoningNote?: string;
  index?: number;
}

const confidenceConfig = {
  high: { label: "Grounded", dot: "bg-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20", text: "text-emerald-400" },
  medium: { label: "Partially grounded", dot: "bg-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20", text: "text-amber-400" },
  inferred: { label: "Inferred", dot: "bg-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20", text: "text-blue-400" },
};

export function ChatMessage({
  message,
  voiceId,
  speechText,
  confidence,
  basedOnMemories,
  reasoningNote,
  index = 0,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const [showMeta, setShowMeta] = useState(false);
  const conf = confidence ? confidenceConfig[confidence] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.35,
        delay: index * 0.03,
        ease: [0.25, 0.46, 0.45, 0.94] as const,
      }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div className={isUser ? "max-w-[78%]" : "max-w-[82%]"}>
        <div
          className={`px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "chat-bubble-user"
              : "chat-bubble-assistant"
          }`}
        >
          {message.content}
        </div>

        {!isUser && (
          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
            <VoiceButton text={speechText ?? message.content} voiceId={voiceId} />

            {conf && (
              <button
                type="button"
                onClick={() => setShowMeta((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all hover:opacity-80 ${conf.bg} ${conf.border} ${conf.text}`}
              >
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${conf.dot}`} />
                {conf.label}
              </button>
            )}
          </div>
        )}

        {!isUser && showMeta && (confidence || reasoningNote || (basedOnMemories && basedOnMemories.length > 0)) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-1.5 overflow-hidden rounded-xl border border-white/6 bg-white/[0.03] px-3 py-2 text-[11px] text-muted space-y-1"
          >
            {reasoningNote && <p>{reasoningNote}</p>}
            {basedOnMemories && basedOnMemories.length > 0 && (
              <p>Memory ages: {basedOnMemories.join(", ")}</p>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
