import { NextResponse } from "next/server";
import {
  DEMO_USER_ID,
  createMemoryWithUploads,
  getMemories,
  saveMemory,
} from "@/lib/store";
import type { Memory } from "@/types";

export async function GET() {
  const memories = await getMemories(DEMO_USER_ID);
  return NextResponse.json(memories);
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    try {
      const form = await request.formData();
      const content = String(form.get("content") ?? "").trim();
      const age = parseInt(String(form.get("age")), 10);
      const year = parseInt(String(form.get("year")), 10);
      const emotionRaw = form.get("emotion");
      const emotion =
        typeof emotionRaw === "string" && emotionRaw.trim()
          ? emotionRaw.trim()
          : undefined;

      if (!content || !Number.isFinite(age) || !Number.isFinite(year)) {
        return NextResponse.json(
          { error: "content, age, and year are required" },
          { status: 400 }
        );
      }

      const video = form.get("video");
      const audio = form.get("audio");
      const videoBuf =
        video instanceof File && video.size > 0
          ? Buffer.from(await video.arrayBuffer())
          : undefined;
      const audioBuf =
        audio instanceof File && audio.size > 0
          ? Buffer.from(await audio.arrayBuffer())
          : undefined;

      const memory = await createMemoryWithUploads(
        {
          userId: DEMO_USER_ID,
          content,
          age,
          year,
          emotion,
        },
        { video: videoBuf, audio: audioBuf }
      );
      return NextResponse.json(memory);
    } catch {
      return NextResponse.json(
        { error: "Invalid multipart body" },
        { status: 400 }
      );
    }
  }

  try {
    const body = (await request.json()) as Partial<Memory>;
    if (
      typeof body.content !== "string" ||
      !body.content.trim() ||
      typeof body.age !== "number" ||
      typeof body.year !== "number"
    ) {
      return NextResponse.json(
        { error: "content, age, and year are required" },
        { status: 400 }
      );
    }
    const memory = await saveMemory({
      userId: DEMO_USER_ID,
      content: body.content.trim(),
      age: body.age,
      year: body.year,
      emotion:
        typeof body.emotion === "string" ? body.emotion.trim() || undefined : undefined,
    });
    return NextResponse.json(memory);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
