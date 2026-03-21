"use client";

import { motion } from "framer-motion";

const steps = [
  {
    number: "01",
    title: "Capture memories",
    description:
      "Write or record important moments, reflections, milestones, and emotions from different periods of life.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Generate a persona",
    description:
      "Echoes shapes those memories into a time-aware version of you with its own voice, tone, and perspective.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Talk across time",
    description:
      "Ask questions, revisit turning points, and hear answers from a persona grounded in your own lived experience.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15, delayChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export function HowItWorksSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="landing-shell">
        <div className="section-divider mb-16 lg:mb-24" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A simple MVP with a powerful emotional payoff
          </h2>
          <p className="mt-4 text-base leading-7 text-foreground/70">
            The experience should feel magical, but the flow must stay easy to
            understand. These three steps explain your concept instantly.
          </p>
        </motion.div>

        <motion.div
          className="mt-10 grid gap-4 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {steps.map((step) => (
            <motion.div
              key={step.number}
              variants={cardVariants}
              className="step-card group rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="text-3xl font-semibold tracking-tight text-accent/90 transition-colors duration-300 group-hover:text-accent">
                  {step.number}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-accent/70 transition-all duration-300 group-hover:border-accent/25 group-hover:bg-accent/10 group-hover:text-accent">
                  {step.icon}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-foreground/70">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
