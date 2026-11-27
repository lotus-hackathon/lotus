import { MAX_UPLOAD_BYTES, mediaSizeError } from "@/components/media-upload-policy";

export class UploadError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
  }
}

// Bound actual bytes BEFORE multipart parsing, including chunked/misreported bodies.
export async function readUploadBody(request: Request): Promise<Uint8Array<ArrayBuffer>> {
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_UPLOAD_BYTES)) {
    await request.body?.cancel();
    throw new UploadError("Upload request must be 4 MiB or smaller.", 413);
  }
  if (!request.body) throw new UploadError("Request body is required.");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_UPLOAD_BYTES) {
        await reader.cancel();
        throw new UploadError("Upload request must be 4 MiB or smaller.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

export async function readUploadForm(request: Request): Promise<FormData> {
  const type = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(type)) {
    throw new UploadError("Expected multipart/form-data.", 415);
  }
  const body = await readUploadBody(request);
  try {
    return await new Response(body, { headers: { "Content-Type": type } }).formData();
  } catch {
    throw new UploadError("Invalid multipart body.");
  }
}

export function validateFields(form: FormData, allowed: readonly string[], repeated: readonly string[] = []) {
  for (const key of form.keys()) {
    if (!allowed.includes(key)) throw new UploadError(`Unexpected field: ${key.slice(0, 40)}`);
    if (!repeated.includes(key) && form.getAll(key).length !== 1) {
      throw new UploadError(`Field ${key} must occur once.`);
    }
  }
}

export function optionalMedia(form: FormData, key: string): File | undefined {
  const value = form.get(key);
  if (value === null) return undefined;
  if (!(value instanceof File)) throw new UploadError(`${key} must be a file.`);
  return value;
}

export function validateMediaSizes(files: readonly File[]) {
  const error = mediaSizeError(files);
  if (error) throw new UploadError(error, files.some((file) => file.size === 0) ? 400 : 413);
}

type AudioFormat = "webm" | "mp3" | "wav" | "ogg" | "m4a";

// Container/header detection, not a full media decoder or malware scanner.
function detectFormat(bytes: Buffer): AudioFormat | null {
  if (bytes.length < 12) return null;
  if (bytes.readUInt32BE(0) === 0x1a45dfa3) {
    // EBML DocType element: 0x4282, size=4, "webm" (Matroska isn't accepted).
    if (bytes.subarray(0, 4096).includes(Buffer.from([0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d]))) return "webm";
  }
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WAVE") return "wav";
  if (bytes.toString("ascii", 0, 4) === "OggS" && bytes[4] === 0 &&
      (bytes.subarray(0, 4096).includes(Buffer.from("OpusHead")) || bytes.subarray(0, 4096).includes(Buffer.from("\x01vorbis")))) return "ogg";
  if (bytes.toString("ascii", 4, 8) === "ftyp" &&
      ["M4A ", "isom", "iso2", "mp41", "mp42"].includes(bytes.toString("ascii", 8, 12))) return "m4a";
  let frame = 0;
  if (bytes.toString("ascii", 0, 3) === "ID3") {
    if ([6, 7, 8, 9].some((i) => bytes[i] > 127)) return null;
    frame = 10 + (bytes[6] << 21) + (bytes[7] << 14) + (bytes[8] << 7) + bytes[9];
    if (bytes[5] & 0x10) frame += 10;
  }
  if (frame + 4 <= bytes.length && bytes[frame] === 0xff && (bytes[frame + 1] & 0xe0) === 0xe0 &&
      (bytes[frame + 1] & 0x18) !== 0x08 && (bytes[frame + 1] & 0x06) === 0x02 &&
      (bytes[frame + 2] & 0xf0) !== 0 && (bytes[frame + 2] & 0xf0) !== 0xf0 && (bytes[frame + 2] & 0x0c) !== 0x0c) return "mp3";
  return null;
}

const mimeTypes: Record<AudioFormat, readonly string[]> = {
  webm: ["audio/webm", "video/webm"],
  mp3: ["audio/mpeg", "audio/mp3"],
  wav: ["audio/wav", "audio/wave", "audio/x-wav", "audio/vnd.wave"],
  ogg: ["audio/ogg", "application/ogg"],
  m4a: ["audio/mp4", "audio/m4a", "audio/x-m4a"],
};

export async function readValidatedMedia(file: File, kind: "video" | "diary-audio" | "clone") {
  const bytes = Buffer.from(await file.arrayBuffer());
  const format = detectFormat(bytes);
  const mime = file.type.split(";")[0].trim().toLowerCase();
  const allowedMime = kind === "video" ? mime === "video/webm"
    : kind === "diary-audio" ? mime === "audio/webm"
    : format !== null && mimeTypes[format].includes(mime) && mime !== "video/webm";
  if (!format || (kind !== "clone" && format !== "webm") || !allowedMime) {
    throw new UploadError(kind === "clone"
      ? "Upload valid MP3, WAV, M4A, Ogg or audio WebM files; file contents must match their type."
      : "Diary clips must be valid WebM files with the matching audio/video type.", 415);
  }
  return { bytes, format, mime };
}
