"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const ctaLinks = [
  { href: "/memories", label: "Go to Memories", primary: true },
  { href: "/persona", label: "View Personas", primary: false },
  { href: "/chat", label: "Open Chat", primary: false },
];

export function FinalCtaSection() {
  return (
    <section className="pb-20 pt-8 lg:pb-28">
      <div className="landing-shell">
        <div className="section-divider mb-16 lg:mb-24" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] as const }}
          className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(167,139,250,0.16),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.025))] p-8 sm:p-10 lg:p-12 transition-colors duration-500 hover:border-white/15"
        >
          <div className="hero-orb -left-10 top-0 hidden lg:block h-48 w-48 opacity-40" />

          <div className="relative z-10 max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-sm font-medium uppercase tracking-[0.2em] text-accent/80"
            >
              Start the experience
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Build a memory today. Talk to it tomorrow.
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-4 text-base leading-7 text-foreground/75"
            >
              Your MVP already has the foundations. This CTA makes the next step
              obvious: capture a memory, generate a persona, and demo the
              conversation flow.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              {ctaLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    link.primary
                      ? "inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-background transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_4px_20px_rgba(167,139,250,0.3)]"
                      : "inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/8 hover:border-white/20"
                  }
                >
                  {link.label}
                </Link>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
