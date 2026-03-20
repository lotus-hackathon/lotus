import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <div className="max-w-lg space-y-6">
        <h1 className="text-5xl font-bold tracking-tight">
          <span className="text-accent">Echoes</span>
        </h1>
        <p className="text-xl text-muted">
          Preserve your stories. Hear them again. Talk across time.
        </p>
        <p className="text-sm text-muted">
          An AI-powered digital legacy platform that turns your memories into
          interactive, time-aware personas you can actually talk to.
        </p>
        <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-center">
          <Link
            href="/memories"
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dim"
          >
            Start Journaling
          </Link>
          <Link
            href="/chat"
            className="rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            Talk to a Persona
          </Link>
        </div>
      </div>
    </div>
  );
}
