"use client";

import { useState, useEffect, useMemo } from "react";
import { PersonaSlider } from "@/components/persona-slider";
import { PersonaCard } from "@/components/persona-card";
import type { Memory, Persona } from "@/types";
import Link from "next/link";

export default function PersonaPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [memoriesLoading, setMemoriesLoading] = useState(true);
  const [selectedAge, setSelectedAge] = useState<number | null>(null);
  const [persona, setPersona] = useState<Persona | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );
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
        if (!cancelled) {
          setErrorMessage("Could not load memories.");
          setStatus("error");
        }
      } finally {
        if (!cancelled) setMemoriesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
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

      const get = await fetch(
        `/api/persona?targetAge=${encodeURIComponent(String(selectedAge))}`
      );
      if (get.ok) {
        const p = (await get.json()) as Persona;
        if (!cancelled) {
          setPersona(p);
          setStatus("ready");
        }
        return;
      }

      const post = await fetch("/api/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetAge: selectedAge }),
      });

      const payload = (await post.json().catch(() => ({}))) as
        | Persona
        | { error?: string };

      if (!post.ok) {
        if (!cancelled) {
          setPersona(null);
          const err =
            "error" in payload && typeof payload.error === "string"
              ? payload.error
              : null;
          setErrorMessage(
            err ??
              (post.status === 503
                ? "Add OPENAI_API_KEY to .env.local to generate personas."
                : "Persona generation failed.")
          );
          setStatus("error");
        }
        return;
      }

      if (!cancelled) {
        setPersona(payload as Persona);
        setStatus("ready");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedAge]);

  if (
    !memoriesLoading &&
    memories.length === 0 &&
    status !== "loading" &&
    selectedAge === null
  ) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold">Your Persona</h1>
        <p className="mt-4 text-sm text-muted">
          Add memories first, then return here to generate a persona at each
          life stage.
        </p>
        <Link
          href="/memories"
          className="mt-6 inline-flex rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dim"
        >
          Go to Memories
        </Link>
      </div>
    );
  }

  if (memoriesLoading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center text-sm text-muted">
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Your Persona</h1>
        <p className="mt-1 text-sm text-muted">
          AI reconstructs who you were at any point in your life, based on your
          memories (OpenAI GPT-4o). Personas are cached in{" "}
          <code className="text-xs">data/db.json</code>.
        </p>
      </div>

      {selectedAge !== null && memoryAges.length > 0 && (
        <div className="mb-8 rounded-lg border border-border bg-surface p-4">
          <PersonaSlider
            ages={memoryAges}
            selectedAge={selectedAge}
            onChange={setSelectedAge}
          />
        </div>
      )}

      {status === "loading" && (
        <p className="text-sm text-muted">Generating persona…</p>
      )}

      {status === "error" && errorMessage && (
        <p className="text-sm text-red-400">{errorMessage}</p>
      )}

      {status === "ready" && persona && <PersonaCard persona={persona} />}

      {status === "ready" && persona && (
        <div className="mt-6 text-center">
          <Link
            href={`/chat?age=${persona.targetAge}`}
            className="inline-flex rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dim"
          >
            Chat with this persona
          </Link>
        </div>
      )}
    </div>
  );
}
