import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { getMemoryById, memoryUploadDir } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ memoryId: string }> }
) {
  const { memoryId } = await context.params;
  const memory = await getMemoryById(memoryId);
  if (!memory?.hasDiaryAudio) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const file = path.join(memoryUploadDir(memoryId), "audio.webm");
  try {
    const buf = await readFile(file);
    return new NextResponse(buf, {
      headers: {
        "Content-Type": "audio/webm",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
}
