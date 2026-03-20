"use client";

import { useState, useRef, useEffect } from "react";
import { seedMemories } from "@/data/seed-memories";
import { ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import type { Message } from "@/types";

// MOCK: replace with real OpenAI chat completion
const MOCK_PERSONA_AGE = 22;
const MOCK_PERSONA_LABEL = `You at age ${MOCK_PERSONA_AGE}`;
const MOCK_PERSONA_SUMMARY = `You are a ${MOCK_PERSONA_AGE}-year-old who just got their first job offer. You feel a mix of pride and anxiety. Your mom's reaction meant everything. You're starting to believe in yourself but the doubt hasn't fully left. You speak with a mix of confidence and vulnerability.`;

const MOCK_RESPONSES = [
  "Honestly? I'm terrified I'm not good enough for this job. Everyone else seems so put together and I'm just... figuring it out as I go. But Mom cried when I told her about the offer, and that made me think maybe I'm doing something right.",
  "I think about the future constantly. Will I be able to afford rent? Will I disappoint my family? But there's this small part of me that's excited too — like I finally have proof that I can actually do something with my life.",
  "Family is everything to me, but it's complicated. They all have opinions about what I should do, and sometimes I just want to make my own choices without feeling guilty about it. I love them though. I really do.",
  "I don't think that's something I'd focus on right now. What matters more to me at this age is figuring out who I am and where I'm headed. Can I tell you about what's been on my mind instead?",
  "That's a big question. I guess right now I'm learning that it's okay to not have everything figured out. College was rough, but getting through it showed me I'm more resilient than I thought. I just hope I can keep that energy going.",
];

function getMockResponse(): string {
  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const relevantMemories = seedMemories.filter(
    (m) => m.age <= MOCK_PERSONA_AGE
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function handleSend(text: string) {
    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // MOCK: simulate API delay
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));

    const assistantMessage: Message = {
      role: "assistant",
      content: getMockResponse(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Persona header */}
      <div className="border-b border-border bg-surface px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-accent">
              {MOCK_PERSONA_LABEL}
            </h1>
            <p className="text-xs text-muted">
              Based on {relevantMemories.length} memories
            </p>
          </div>
          <div className="text-xs text-muted">
            Simulated persona
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-2xl space-y-4">
          {messages.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg font-medium text-foreground/60">
                Start a conversation with your past self
              </p>
              <p className="mt-2 text-sm text-muted">
                Try asking: &ldquo;What are you most worried about right
                now?&rdquo;
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-2.5 text-sm text-muted">
                Thinking...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-border bg-surface px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
}
