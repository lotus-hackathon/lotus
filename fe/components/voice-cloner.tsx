"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/types";

interface VoiceClonerProps {
  onClose: () => void;
  onCloned: (voiceId: string, name: string) => void;
}

type Tab = "upload" | "record" | "diaries";
type RecordState = "idle" | "recording" | "recorded";
type SubmitState = "idle" | "uploading" | "done" | "error";

function fmtSecs(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function VoiceCloner({ onClose, onCloned }: VoiceClonerProps) {
  const [tab, setTab] = useState<Tab>("upload");
  const [files, setFiles] = useState<File[]>([]);
  const [recordState, setRecordState] = useState<RecordState>("idle");
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedSecs, setRecordedSecs] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [cloneName, setCloneName] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [clonedId, setClonedId] = useState<string | null>(null);
  const [diaryList, setDiaryList] = useState<Memory[]>([]);
  const [diarySelected, setDiarySelected] = useState<Set<string>>(new Set());

  const mrRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (tab !== "diaries") return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/memories");
        const list = (await res.json()) as Memory[];
        if (cancelled) return;
        const withAudio = list.filter((m) => m.hasDiaryAudio);
        setDiaryList(withAudio);
        setDiarySelected(new Set(withAudio.map((m) => m.id)));
      } catch {
        if (!cancelled) setDiaryList([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tab]);

  function toggleDiary(id: string) {
    setDiarySelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function startRecording() {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const mr = new MediaRecorder(stream, { mimeType });
      mrRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mimeType,
        });
        setRecordedBlob(blob);
        setRecordedSecs((s) => s);
        setRecordState("recorded");
        streamRef.current?.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };

      mr.start(200);
      setRecordState("recording");
      setRecordedSecs(0);
      setRecordedBlob(null);
      timerRef.current = setInterval(() => setRecordedSecs((s) => s + 1), 1000);
    } catch {
      setErrorMsg("Microphone access denied — allow access and try again.");
    }
  }

  function stopRecording() {
    mrRef.current?.stop();
  }

  function resetRecording() {
    setRecordedBlob(null);
    setRecordedSecs(0);
    setRecordState("idle");
  }

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const valid = Array.from(incoming).filter((f) => f.type.startsWith("audio/"));
    if (valid.length === 0) {
      setErrorMsg("Only audio files are accepted (mp3, wav, m4a, ogg, webm…).");
      return;
    }
    setFiles((prev) => [...prev, ...valid]);
  }

  function removeFile(i: number) {
    setFiles((f) => f.filter((_, idx) => idx !== i));
  }

  async function handleClone() {
    setErrorMsg(null);

    if (!cloneName.trim()) {
      setErrorMsg("Give your voice clone a name.");
      return;
    }

    const hasFiles = files.length > 0;
    const hasRec = recordedBlob !== null;
    const hasDiaries = tab === "diaries" && diarySelected.size > 0;

    if (tab === "diaries") {
      if (!hasDiaries) {
        setErrorMsg("Select at least one diary entry with audio.");
        return;
      }
    } else if (!hasFiles && !hasRec) {
      setErrorMsg(
        tab === "upload"
          ? "Select at least one audio file."
          : "Record your voice first."
      );
      return;
    }

    setSubmitState("uploading");

    const fd = new FormData();
    fd.append("name", cloneName.trim());

    if (tab === "upload") {
      files.forEach((f) => fd.append("files", f));
    } else if (tab === "record" && hasRec) {
      fd.append("files", recordedBlob!, "recording.webm");
    } else if (tab === "diaries") {
      let appended = 0;
      for (const id of diarySelected) {
        const r = await fetch(`/api/media/${id}/audio`);
        if (!r.ok) continue;
        const blob = await r.blob();
        fd.append("files", blob, `diary-${id}.webm`);
        appended++;
      }
      if (appended === 0) {
        setErrorMsg("Could not load diary audio files from the server.");
        setSubmitState("error");
        return;
      }
    }

    try {
      const res = await fetch("/api/voice-clone", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
        voiceId?: string;
        name?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? "Clone failed — check your ElevenLabs plan.");
        setSubmitState("error");
        return;
      }

      const newId = data.voiceId!;
      setClonedId(newId);
      setSubmitState("done");
      onCloned(newId, data.name ?? cloneName.trim());
    } catch {
      setErrorMsg("Network error — try again.");
      setSubmitState("error");
    }
  }

  const readyToSubmit =
    submitState !== "uploading" &&
    submitState !== "done" &&
    recordState !== "recording" &&
    cloneName.trim().length > 0 &&
    ((tab === "upload" && files.length > 0) ||
      (tab === "record" && recordedBlob !== null) ||
      (tab === "diaries" && diarySelected.size > 0));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* panel */}
      <div className="relative flex w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-t-2xl border border-border bg-background p-6 shadow-2xl sm:rounded-2xl max-h-[92vh]">
        {/* header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Clone your voice</h2>
            <p className="mt-0.5 text-xs leading-snug text-muted">
              Upload audio, record here, or pull audio from your video diary
              memories — ElevenLabs builds a voice for Listen (clone requires a
              paid plan).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-1.5 text-muted transition-colors hover:bg-surface hover:text-foreground"
            aria-label="Close"
          >
            <XIcon />
          </button>
        </div>

        {/* tabs */}
        <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-border text-xs sm:text-sm">
          {(["upload", "record", "diaries"] as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setErrorMsg(null);
                setSubmitState("idle");
              }}
              className={`py-2 font-medium transition-colors ${
                tab === t
                  ? "bg-accent text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t === "upload"
                ? "Upload"
                : t === "record"
                  ? "Record"
                  : "Diaries"}
            </button>
          ))}
        </div>

        {/* ── upload tab ── */}
        {tab === "upload" && (
          <div className="flex flex-col gap-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={`rounded-lg border-2 border-dashed p-7 text-center transition-colors ${
                isDragging
                  ? "border-accent bg-accent/5"
                  : "border-border hover:border-accent/50"
              }`}
            >
              <MicUploadIcon />
              <p className="mt-2 text-sm text-muted">
                Drag audio here, or{" "}
                <label
                  htmlFor="voice-file-upload"
                  className="cursor-pointer text-accent underline underline-offset-2"
                >
                  browse
                </label>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                mp3, wav, m4a, ogg, webm · 1–5 min of clear natural speech
                recommended per file
              </p>
              <input
                id="voice-file-upload"
                type="file"
                accept="audio/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {files.length > 0 && (
              <ul className="space-y-1.5">
                {files.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs"
                  >
                    <span className="min-w-0 truncate text-foreground/80">
                      {f.name}
                    </span>
                    <span className="shrink-0 text-muted">
                      {(f.size / 1024 / 1024).toFixed(1)} MB
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="shrink-0 text-muted hover:text-foreground"
                      aria-label="Remove"
                    >
                      <SmallXIcon />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ── record tab ── */}
        {tab === "diaries" && (
          <div className="flex flex-col gap-2">
            {diaryList.length === 0 ? (
              <p className="text-sm text-muted">
                No diary audio yet. On Memories, add a memory and use{" "}
                <strong className="font-medium text-foreground/70">
                  Record video + voice clip
                </strong>
                — we save a separate audio track for training.
              </p>
            ) : (
              <>
                <p className="text-[11px] text-muted">
                  Using the mic audio captured with each video diary (not the
                  video file). Uncheck entries you want to skip.
                </p>
                <ul className="max-h-48 space-y-1.5 overflow-y-auto rounded-md border border-border p-2">
                  {diaryList.map((m) => (
                    <li key={m.id}>
                      <label className="flex cursor-pointer items-start gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={diarySelected.has(m.id)}
                          onChange={() => toggleDiary(m.id)}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="text-foreground/90">
                            Age {m.age}, {m.year}
                          </span>
                          <span className="ml-1 text-muted">
                            — {m.content.slice(0, 72)}
                            {m.content.length > 72 ? "…" : ""}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {tab === "record" && (
          <div className="flex flex-col items-center gap-5 py-2">
            {recordState === "idle" && (
              <>
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex h-20 w-20 items-center justify-center rounded-full border border-border bg-surface transition-colors hover:border-accent hover:bg-accent/5"
                >
                  <MicIcon size={28} className="text-muted" />
                </button>
                <p className="max-w-[260px] text-center text-sm text-muted">
                  Speak naturally for 1–5 minutes. Read a book passage, tell a
                  story — any clear speech works.
                </p>
              </>
            )}

            {recordState === "recording" && (
              <>
                <div className="relative flex h-20 w-20 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-30" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 ring-4 ring-red-500/40">
                    <MicIcon size={28} className="text-red-500" />
                  </div>
                </div>
                <p className="font-mono text-2xl tabular-nums text-foreground">
                  {fmtSecs(recordedSecs)}
                </p>
                {recordedSecs < 60 && (
                  <p className="text-xs text-muted">
                    Keep going — {60 - recordedSecs}s until minimum quality
                  </p>
                )}
                <button
                  type="button"
                  onClick={stopRecording}
                  className="rounded-full bg-red-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
                >
                  Stop recording
                </button>
              </>
            )}

            {recordState === "recorded" && (
              <>
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent/15 ring-4 ring-accent/20">
                  <MicIcon size={28} className="text-accent" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">
                    {fmtSecs(recordedSecs)} recorded
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {recordedSecs < 60
                      ? "Short sample — quality may vary. You can re-record for better results."
                      : "Good length — this should produce a solid clone."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetRecording}
                  className="text-xs text-muted underline underline-offset-2 hover:text-foreground"
                >
                  Re-record
                </button>
              </>
            )}
          </div>
        )}

        {/* name + submit */}
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={cloneName}
            onChange={(e) => setCloneName(e.target.value)}
            placeholder="Name this clone (e.g. My Voice, 22-year-old me)"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          {submitState === "done" && clonedId && (
            <div className="rounded-md border border-green-600/30 bg-green-600/8 px-3 py-2.5">
              <p className="text-xs font-medium text-green-400">
                Voice cloned successfully
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                ID:{" "}
                <code className="text-[10px] text-foreground/70">{clonedId}</code>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Already selected — hit{" "}
                <strong className="font-medium text-foreground/70">Listen</strong>{" "}
                on any persona reply to hear your voice.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleClone}
            disabled={!readyToSubmit}
            className="rounded-full bg-accent py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-dim disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitState === "uploading"
              ? "Cloning…"
              : submitState === "done"
                ? "Cloned ✓"
                : "Create voice clone"}
          </button>
        </div>

        {/* coming soon: video avatar */}
        <div className="rounded-lg border border-dashed border-border p-4">
          <div className="mb-1.5 flex items-center gap-2">
            <VideoIcon />
            <span className="text-xs font-medium text-foreground/70">
              Video avatar
            </span>
            <span className="rounded-full border border-border px-1.5 py-0.5 text-[10px] text-muted">
              coming soon
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted">
            Upload a photo or short video of yourself — an animated avatar will
            lip-sync to persona responses in real time. Planned integration with{" "}
            <span className="text-foreground/60">D-ID</span> or{" "}
            <span className="text-foreground/60">HeyGen</span> for talking-head
            generation.
          </p>
        </div>
      </div>
    </div>
  );
}

function XIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function SmallXIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function MicUploadIcon() {
  return (
    <svg
      className="mx-auto text-muted"
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M9 22h6" />
    </svg>
  );
}

function MicIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M9 22h6" />
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-muted"
      aria-hidden
    >
      <path d="m22 8-6 4 6 4V8Z" />
      <rect x="2" y="6" width="14" height="12" rx="2" />
    </svg>
  );
}
