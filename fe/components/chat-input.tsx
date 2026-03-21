"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  suggestions?: string[];
}

function useTypewriter(phrases: string[], {
  typeCharDelay = 22,
  deleteCharDelay = 12,
  pauseAfterType = 2200,
  pauseAfterDelete = 400,
}: {
  typeCharDelay?: number;
  deleteCharDelay?: number;
  pauseAfterType?: number;
  pauseAfterDelete?: number;
} = {}) {
  const [display, setDisplay] = useState("");
  const indexRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const clear = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  useEffect(() => {
    if (phrases.length === 0) return;

    let phraseIdx = indexRef.current % phrases.length;
    let phrase = phrases[phraseIdx];
    let charPos = 0;
    let phase: "typing" | "pausing" | "deleting" | "gap" = "typing";

    function tick() {
      if (phase === "typing") {
        if (charPos <= phrase.length) {
          setDisplay(phrase.slice(0, charPos));
          charPos++;
          timeoutRef.current = setTimeout(
            tick,
            charPos > phrase.length ? pauseAfterType : typeCharDelay
          );
          if (charPos > phrase.length) phase = "pausing";
        }
      } else if (phase === "pausing") {
        phase = "deleting";
        charPos = phrase.length;
        tick();
      } else if (phase === "deleting") {
        charPos--;
        if (charPos <= 0) {
          setDisplay("");
          phase = "gap";
          timeoutRef.current = setTimeout(tick, pauseAfterDelete);
        } else {
          setDisplay(phrase.slice(0, charPos));
          timeoutRef.current = setTimeout(tick, deleteCharDelay);
        }
      } else if (phase === "gap") {
        phraseIdx = (phraseIdx + 1) % phrases.length;
        indexRef.current = phraseIdx;
        phrase = phrases[phraseIdx];
        charPos = 0;
        phase = "typing";
        tick();
      }
    }

    tick();

    return clear;
  }, [phrases, typeCharDelay, deleteCharDelay, pauseAfterType, pauseAfterDelete, clear]);

  return display;
}

const DEFAULT_SUGGESTIONS = [
  "What are you most afraid of right now?",
  "What do you dream about for your future?",
  "Do you feel like you chose the right path?",
  "What matters most to you right now?",
  "How do you handle your family's expectations?",
];

export function ChatInput({ onSend, disabled, suggestions }: ChatInputProps) {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const phrases = suggestions && suggestions.length > 0 ? suggestions : DEFAULT_SUGGESTIONS;
  const animated = useTypewriter(phrases);

  const showAnimated = text.length === 0 && !isFocused && !disabled;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-1">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={isFocused ? "Ask your past self something..." : ""}
          disabled={disabled}
          className="glass-input w-full px-4 py-2.5 disabled:opacity-40"
        />
        {showAnimated && (
          <div
            onClick={() => inputRef.current?.focus()}
            className="pointer-events-auto absolute inset-0 flex cursor-text items-center px-4 text-sm text-muted/50"
          >
            <span>{animated}</span>
            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-accent/40" />
          </div>
        )}
      </div>
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_4px_16px_rgba(167,139,250,0.3)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none"
      >
        Send
      </button>
    </form>
  );
}
