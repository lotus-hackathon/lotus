import type { Memory } from "@/types";

const emotionColors: Record<string, string> = {
  restless: "bg-yellow-500/20 text-yellow-400",
  anxious: "bg-orange-500/20 text-orange-400",
  proud: "bg-green-500/20 text-green-400",
  pressured: "bg-red-500/20 text-red-400",
  hopeful: "bg-cyan-500/20 text-cyan-400",
  grounded: "bg-blue-500/20 text-blue-400",
  reflective: "bg-purple-500/20 text-purple-400",
  wise: "bg-indigo-500/20 text-indigo-400",
};

export function MemoryCard({ memory }: { memory: Memory }) {
  const colorClass =
    emotionColors[memory.emotion ?? ""] ?? "bg-muted/20 text-muted";

  return (
    <div className="group relative flex gap-4">
      {/* Timeline dot and line */}
      <div className="flex flex-col items-center">
        <div className="h-3 w-3 rounded-full border-2 border-accent bg-background" />
        <div className="w-px flex-1 bg-border" />
      </div>

      {/* Card */}
      <div className="mb-6 flex-1 rounded-lg border border-border bg-surface p-4 transition-colors group-hover:bg-surface-hover">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-sm font-medium text-accent">Age {memory.age}</span>
          <span className="text-sm text-muted">{memory.year}</span>
          {memory.emotion && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${colorClass}`}
            >
              {memory.emotion}
            </span>
          )}
        </div>
        <p className="text-sm leading-relaxed text-foreground/80">
          {memory.content}
        </p>
        {memory.hasVideo && (
          <video
            src={`/api/media/${memory.id}/video`}
            controls
            playsInline
            className="mt-3 w-full max-w-md rounded-md border border-border bg-black/30"
          />
        )}
      </div>
    </div>
  );
}
