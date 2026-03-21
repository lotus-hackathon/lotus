import type { Message } from "@/types";
import { VoiceButton } from "@/components/voice-button";

export function ChatMessage({
  message,
  voiceId,
}: {
  message: Message;
  voiceId?: string | null;
}) {
  const isUser = message.role === "user";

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
          <VoiceButton text={message.content} voiceId={voiceId} />
        )}
      </div>
    </div>
  );
}
