import { NextResponse } from "next/server";
import {
  DEMO_USER_ID,
  createMemoryWithUploads,
  getMemories,
  saveMemory,
} from "@/lib/store";
import type { Memory } from "@/types";
import { UploadError, optionalMedia, readUploadBody, readUploadForm, readValidatedMedia, validateFields, validateMediaSizes } from "../_media/upload";

export async function GET() {
  const memories = await getMemories(DEMO_USER_ID);
  return NextResponse.json(memories);
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    try {
      const form = await readUploadForm(request);
      validateFields(form, ["content", "age", "year", "emotion", "video", "audio"]);
      for (const field of ["content", "age", "year", "emotion"]) {
        if (form.has(field) && typeof form.get(field) !== "string") {
          throw new UploadError(`${field} must be text.`);
        }
      }
      const content = String(form.get("content") ?? "").trim();
      const age = parseInt(String(form.get("age")), 10);
      const year = parseInt(String(form.get("year")), 10);
      const emotionRaw = form.get("emotion");
      const emotion =
        typeof emotionRaw === "string" && emotionRaw.trim()
          ? emotionRaw.trim()
          : undefined;

      if (!content || content.length > 10000 || (emotion?.length ?? 0) > 100 ||
          !/^\d+$/.test(String(form.get("age"))) || !/^\d+$/.test(String(form.get("year"))) ||
          !Number.isInteger(age) || age < 1 || age > 120 || !Number.isInteger(year) || year < 1900 || year > 2100) {
        return NextResponse.json(
          { error: "Use content up to 10,000 characters, age 1–120, year 1900–2100 and emotion up to 100 characters." },
          { status: 400 }
        );
      }

      const video = optionalMedia(form, "video");
      const audio = optionalMedia(form, "audio");
      validateMediaSizes([video, audio].filter((file): file is File => file !== undefined));
      const videoBuf = video ? (await readValidatedMedia(video, "video")).bytes : undefined;
      const audioBuf = audio ? (await readValidatedMedia(audio, "diary-audio")).bytes : undefined;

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
    } catch (error) {
      if (error instanceof UploadError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      return NextResponse.json(
        { error: "Could not save memory. Please try again." },
        { status: 500 }
      );
    }
  }

  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return NextResponse.json({ error: "Expected JSON or multipart/form-data." }, { status: 415 });
  }
  try {
    const bytes = await readUploadBody(request);
    let body: Partial<Memory>;
    try {
      body = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Memory>;
    } catch {
      throw new UploadError("Invalid JSON body.");
    }
    if (
      !body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.content !== "string" ||
      !body.content.trim() ||
      body.content.length > 10000 ||
      typeof body.age !== "number" || !Number.isInteger(body.age) || body.age < 1 || body.age > 120 ||
      typeof body.year !== "number" || !Number.isInteger(body.year) || body.year < 1900 || body.year > 2100 ||
      (body.emotion !== undefined && (typeof body.emotion !== "string" || body.emotion.length > 100))
    ) {
      return NextResponse.json(
        { error: "Use content up to 10,000 characters, age 1–120, year 1900–2100 and emotion up to 100 characters." },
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
  } catch (error) {
    if (error instanceof UploadError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Could not save memory. Please try again." }, { status: 500 });
  }
}
