import Link from "next/link";

export function FinalCtaSection() {
  return (
    <section className="section-lazy pb-20 pt-8 lg:pb-28">
      <div className="landing-shell">
        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(167,139,250,0.16),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.025))] p-8 sm:p-10 lg:p-12">
          <div className="hero-orb -left-10 top-0 hidden lg:block h-48 w-48 opacity-40" />

          <div className="relative z-10 max-w-3xl">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80">
              Start the experience
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Build a memory today. Talk to it tomorrow.
            </h2>
            <p className="mt-4 text-base leading-7 text-foreground/75">
              Your MVP already has the foundations. This CTA makes the next step
              obvious: capture a memory, generate a persona, and demo the
              conversation flow.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/memories"
                className="inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff]"
              >
                Go to Memories
              </Link>
              <Link
                href="/persona"
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-foreground transition-all hover:-translate-y-0.5 hover:bg-white/8"
              >
                View Personas
              </Link>
              <Link
                href="/chat"
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-foreground transition-all hover:-translate-y-0.5 hover:bg-white/8"
              >
                Open Chat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}