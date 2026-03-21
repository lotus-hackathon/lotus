"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { PersonaSlider } from "@/components/persona-slider";
import { PersonaCard } from "@/components/persona-card";
import type { Memory, Persona } from "@/types";
import Link from "next/link";

export default function PersonaPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [memoriesLoading, setMemoriesLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState<number | null>(null);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/memories");
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as Memory[];
        if (cancelled) return;
        setMemories(data);
        const ages = [...new Set(data.map((m) => m.age))].sort((a, b) => a - b);
        if (ages.length > 0) setSelectedAge(ages[0]);
      } catch {
        if (!cancelled) { setErrorMessage("Could not load memories."); setStatus("error"); }
      } finally {
        if (!cancelled) setMemoriesLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const memoryAges = useMemo(
    () => [...new Set(memories.map((m) => m.age))].sort((a, b) => a - b),
    [memories]
  );

  useEffect(() => {
    if (selectedAge === null) return;
    let cancelled = false;
    (async () => {
      setStatus("loading");
      setErrorMessage(null);
      const get = await fetch(`/api/persona?targetAge=${encodeURIComponent(String(selectedAge))}`);
      if (get.ok) {
        const p = (await get.json()) as Persona;
        if (!cancelled) { setPersona(p); setStatus("ready"); }
        return;
      }
      const post = await fetch("/api/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetAge: selectedAge }),
      });
      const payload = (await post.json().catch(() => ({}))) as Persona | { error?: string };
      if (!post.ok) {
        if (!cancelled) {
          setPersona(null);
          const err = "error" in payload && typeof payload.error === "string" ? payload.error : null;
          setErrorMessage(err ?? (post.status === 503 ? "Add OPENAI_API_KEY to .env.local to generate personas." : "Persona generation failed."));
          setStatus("error");
        }
        return;
      }
      if (!cancelled) { setPersona(payload as Persona); setStatus("ready"); }
    })();
    return () => { cancelled = true; };
  }, [selectedAge]);

  if (!memoriesLoading && memories.length === 0 && status !== "loading" && selectedAge === null) {
    return (
      <div className="page-shell py-8">
        <div className="page-header">
          <div className="label"><span className="label-dot" />Persona generation</div>
          <h1>Your Persona</h1>
          <p className="subtitle">
            Add memories first, then return here to generate a persona at each life stage.
          </p>
        </div>
        <Link href="/memories"
          className="inline-flex rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_4px_20px_rgba(167,139,250,0.3)]">
          Go to Memories
        </Link>
      </div>
    );
  }

  if (memoriesLoading) {
    return (
      <div className="page-shell flex flex-1 items-center justify-center py-16">
        <div className="flex items-center gap-2 text-sm text-muted">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div className="label"><span className="label-dot" />AI persona reconstruction</div>
        <h1>Your Persona</h1>
        <p className="subtitle">
          AI reconstructs who you were at any point in your life, shaped by your
          diary entries across time.
        </p>
      </motion.div>

      {selectedAge !== null && memoryAges.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-card mb-8 p-5"
        >
          <PersonaSlider ages={memoryAges} selectedAge={selectedAge} onChange={setSelectedAge} />
        </motion.div>
      )}

      {status === "loading" && (
        <div className="glass-card flex items-center gap-3 p-6">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />
          <span className="text-sm text-muted">Generating persona for age {selectedAge}…</span>
        </div>
      )}

      {status === "error" && errorMessage && (
        <div className="glass-card p-5">
          <p className="text-sm text-red-400">{errorMessage}</p>
        </div>
      )}

      {status === "ready" && persona && (
        <>
          <PersonaCard persona={persona} />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-center"
          >
            <Link href={`/chat?age=${persona.targetAge}`}
              className="inline-flex rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_4px_20px_rgba(167,139,250,0.3)]">
              Chat with this persona
            </Link>
          </motion.div>
        </>
      )}
    </div>
  );
}
