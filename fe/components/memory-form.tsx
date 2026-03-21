"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type MemorySavePayload = {
  content: string;
  age: number;
  year: number;
  emotion?: string;
  videoBlob?: Blob;
  audioBlob?: Blob;
};

interface MemoryFormProps {
  onSave: (payload: MemorySavePayload) => Promise<boolean>;
}

type DiaryState = "off" | "recording" | "ready";

function pickVideoMime(): string {
  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")) return "video/webm;codecs=vp9,opus";
  if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")) return "video/webm;codecs=vp8,opus";
  return "video/webm";
}

function pickAudioMime(): string {
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) return "audio/webm;codecs=opus";
  return "audio/webm";
}

export function MemoryForm({ onSave }: MemoryFormProps) {
  const [content, setContent] = useState("");
  const [age, setAge] = useState("");
  const [year, setYear] = useState("");
  const [emotion, setEmotion] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [diaryError, setDiaryError] = useState<string | null>(null);
  const [diaryState, setDiaryState] = useState<DiaryState>("off");
  const [diarySecs, setDiarySecs] = useState(0);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [diaryPreviewUrl, setDiaryPreviewUrl] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const videoMrRef = useRef<MediaRecorder | null>(null);
  const audioMrRef = useRef<MediaRecorder | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const audioChunksRef = useRef<Blob[]>([]);
  const stopsPendingRef = useRef(0);
  const diaryTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (diaryTimerRef.current) clearInterval(diaryTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => { if (diaryPreviewUrl) URL.revokeObjectURL(diaryPreviewUrl); };
  }, [diaryPreviewUrl]);

  function clearDiary() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    videoMrRef.current = null;
    audioMrRef.current = null;
    setDiaryPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setVideoBlob(null);
    setAudioBlob(null);
    setDiaryState("off");
    setDiarySecs(0);
    setDiaryError(null);
    if (diaryTimerRef.current) { clearInterval(diaryTimerRef.current); diaryTimerRef.current = null; }
  }

  async function startDiaryRecording() {
    setDiaryError(null);
    clearDiary();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 } }, audio: true });
      streamRef.current = stream;
      const videoMime = pickVideoMime();
      const audioMime = pickAudioMime();
      videoChunksRef.current = [];
      audioChunksRef.current = [];
      const videoMr = new MediaRecorder(stream, { mimeType: videoMime });
      const audioOnly = new MediaStream(stream.getAudioTracks());
      const audioMr = new MediaRecorder(audioOnly, { mimeType: audioMime });
      videoMrRef.current = videoMr;
      audioMrRef.current = audioMr;
      videoMr.ondataavailable = (e) => { if (e.data.size > 0) videoChunksRef.current.push(e.data); };
      audioMr.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      stopsPendingRef.current = 2;
      const onStop = () => {
        stopsPendingRef.current -= 1;
        if (stopsPendingRef.current > 0) return;
        const vBlob = new Blob(videoChunksRef.current, { type: videoMime });
        const aBlob = new Blob(audioChunksRef.current, { type: audioMime });
        setVideoBlob(vBlob);
        setAudioBlob(aBlob);
        setDiaryPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(vBlob); });
        setDiaryState("ready");
        stream.getTracks().forEach((t) => t.stop());
        if (diaryTimerRef.current) { clearInterval(diaryTimerRef.current); diaryTimerRef.current = null; }
      };
      videoMr.onstop = onStop;
      audioMr.onstop = onStop;
      videoMr.start(250);
      audioMr.start(250);
      setDiaryState("recording");
      setDiarySecs(0);
      diaryTimerRef.current = setInterval(() => setDiarySecs((s) => s + 1), 1000);
    } catch {
      setDiaryError("Camera/mic access denied — allow access to record a video diary.");
      clearDiary();
    }
  }

  function stopDiaryRecording() {
    videoMrRef.current?.stop();
    audioMrRef.current?.stop();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !age || !year || saving) return;
    setSaving(true);
    const ok = await onSave({
      content: content.trim(),
      age: parseInt(age, 10),
      year: parseInt(year, 10),
      emotion: emotion.trim() || undefined,
      videoBlob: videoBlob ?? undefined,
      audioBlob: audioBlob ?? undefined,
    });
    setSaving(false);
    if (ok) {
      setContent(""); setAge(""); setYear(""); setEmotion("");
      clearDiary();
      setIsOpen(false);
    }
  }

  if (!isOpen) {
    return (
      <motion.button
        type="button"
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-accent"
      >
        + Add a new diary entry
      </motion.button>
    );
  }

  return (
    <AnimatePresence>
      <motion.form
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        onSubmit={handleSubmit}
        className="glass-card space-y-4 p-5"
      >
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What happened? How did you feel? Write freely…"
          className="glass-input w-full resize-none p-3"
          rows={4}
          autoFocus
        />

        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
          <p className="text-xs font-medium text-foreground/80">Video diary (optional)</p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted">
            Record yourself talking about this memory. Audio can train your ElevenLabs voice.
          </p>
          {diaryError && <p className="mt-2 text-[11px] text-red-400">{diaryError}</p>}
          {diaryState === "off" && (
            <button type="button" onClick={startDiaryRecording}
              className="mt-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-muted transition-colors hover:border-accent/30 hover:text-accent">
              Record video + voice clip
            </button>
          )}
          {diaryState === "recording" && (
            <div className="mt-3 flex flex-col items-center gap-2">
              <p className="font-mono text-lg tabular-nums text-foreground">
                {Math.floor(diarySecs / 60)}:{String(diarySecs % 60).padStart(2, "0")}
              </p>
              <button type="button" onClick={stopDiaryRecording}
                className="rounded-full bg-red-500 px-4 py-2 text-xs font-medium text-white hover:bg-red-600">
                Stop recording
              </button>
            </div>
          )}
          {diaryState === "ready" && diaryPreviewUrl && (
            <div className="mt-3 space-y-2">
              <video src={diaryPreviewUrl} controls playsInline
                className="max-h-48 w-full rounded-xl border border-white/10 bg-black/40" />
              <button type="button" onClick={clearDiary}
                className="text-[11px] text-muted underline underline-offset-2 hover:text-foreground">
                Remove clip
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <input type="number" value={age} onChange={(e) => setAge(e.target.value)}
            placeholder="Age" min={1} max={120} required
            className="glass-input w-20 px-3 py-2" />
          <input type="number" value={year} onChange={(e) => setYear(e.target.value)}
            placeholder="Year" min={1900} max={2100} required
            className="glass-input w-24 px-3 py-2" />
          <input type="text" value={emotion} onChange={(e) => setEmotion(e.target.value)}
            placeholder="Emotion (optional)"
            className="glass-input min-w-[120px] flex-1 px-3 py-2" />
        </div>

        <div className="flex gap-2">
          <button type="submit" disabled={saving}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background transition-all hover:-translate-y-0.5 hover:bg-[#b89cff] hover:shadow-[0_4px_20px_rgba(167,139,250,0.3)] disabled:opacity-50">
            {saving ? "Saving…" : "Save memory"}
          </button>
          <button type="button" onClick={() => { clearDiary(); setIsOpen(false); }}
            className="rounded-full px-4 py-2.5 text-sm text-muted transition-colors hover:text-foreground">
            Cancel
          </button>
        </div>
      </motion.form>
    </AnimatePresence>
  );
}
