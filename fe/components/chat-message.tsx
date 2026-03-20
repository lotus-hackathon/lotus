import type { Message } from "@/types";

export function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-accent text-background rounded-br-md"
            : "bg-surface border border-border text-foreground/90 rounded-bl-md"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}
