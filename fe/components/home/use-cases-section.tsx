"use client";

import { motion } from "framer-motion";

const useCases = [
  {
    title: "Personal reflection",
    text: "Revisit younger versions of yourself and ask questions you could never ask in the moment.",
    quote: "What did I need to hear back then?",
  },
  {
    title: "Family legacy",
    text: "Preserve stories, values, and voice so future generations can experience them more intimately.",
    quote: "A memory should feel lived, not archived.",
  },
  {
    title: "Voice and presence",
    text: "Pair memory with conversation and audio so recollection feels closer to a living exchange.",
    quote: "Not just a journal entry — a response.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export function UseCasesSection() {
  return (
    <section className="py-16 lg:py-24">
      <div className="landing-shell">
        <div className="section-divider mb-16 lg:mb-24" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.025))] p-6 sm:p-8 lg:p-10"
        >
          <div className="grid gap-10 xl:grid-cols-[0.92fr_1.08fr]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            >
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80">
                Why Echoes matters
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                More than storage. More than chat.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-foreground/70">
                Echoes doesn&rsquo;t just save your memories — it brings them to
                life. Have real conversations with who you were, grounded in what
                you actually lived through.
              </p>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                className="mt-8 rounded-[28px] border border-accent/15 bg-accent/[0.08] p-5 transition-colors duration-300 hover:border-accent/25"
              >
                <p className="text-sm uppercase tracking-[0.2em] text-accent/80">
                  Example moment
                </p>
                <p className="mt-3 text-lg leading-8 text-foreground/90">
                  &ldquo;I was afraid no one would understand me.&rdquo;
                </p>
                <p className="mt-4 text-sm leading-6 text-foreground/70">
                  Echoes turns moments like this into personas that can respond
                  with reflection, reassurance, and memory-aware context.
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              className="grid gap-4"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              {useCases.map((item) => (
                <motion.div
                  key={item.title}
                  variants={cardVariants}
                  className="use-case-card rounded-[28px] border border-white/10 bg-black/25 p-6"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-muted">
                      Use case
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-foreground/70">
                    {item.text}
                  </p>
                  <p className="mt-5 border-l border-accent/40 pl-4 text-sm italic text-accent/90 transition-colors duration-300 hover:border-accent/60">
                    {item.quote}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
