import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");
const cache = new Map();
const writes = [];
const providerCalls = [];
const store = {
  DEMO_USER_ID: "demo",
  createMemoryWithUploads: async (...args) => { writes.push(args); return { id: "saved" }; },
  saveMemory: async (...args) => { writes.push(args); return { id: "saved" }; },
};
function load(relative) {
  const filename = path.resolve(root, relative);
  if (cache.has(filename)) return cache.get(filename);
  const compiledModule = { exports: {} };
  cache.set(filename, compiledModule.exports);
  const source = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const localRequire = (id) => {
    if (id === "@/lib/store") return store;
    if (id.startsWith("@/")) return load(`${id.slice(2)}.ts`);
    if (id.startsWith(".")) return load(path.relative(root, path.resolve(path.dirname(filename), `${id}.ts`)));
    return require(id);
  };
  vm.runInNewContext(source, {
    module: compiledModule, exports: compiledModule.exports, require: localRequire,
    Buffer, File, Blob, FormData, Request, Response, TextDecoder, Uint8Array, AbortSignal,
    process: { env: { ELEVENLABS_API_KEY: "test-only" } },
    fetch: async (...args) => { providerCalls.push(args); return Response.json({ voice_id: "test-voice" }); },
  }, { filename });
  return compiledModule.exports;
}

const upload = load("app/api/_media/upload.ts");
const limits = load("components/media-upload-policy.ts");
const memories = load("app/api/memories/route.ts");
const clone = load("app/api/voice-clone/route.ts");
// PCM WAV header plus one sample. Test data never touches the filesystem store/provider.
const wav = Buffer.from("524946462600000057415645666d74201000000001000100803e0000007d00000200100064617461020000000000", "hex");
const webm = Buffer.from("1a45dfa38b4282847765626d4287810418538067ff", "hex");
const audio = (bytes = wav, type = "audio/wav") => new File([bytes], "sample.wav", { type });
function memoryForm() {
  const form = new FormData();
  form.set("content", "A diary entry"); form.set("age", "22"); form.set("year", "2020");
  return form;
}
const request = (form, route = "memories") => new Request(`http://localhost/api/${route}`, { method: "POST", body: form });
const cloneForm = (...files) => {
  const form = new FormData(); form.set("name", "Demo voice");
  for (const file of files) form.append("files", file);
  return form;
};

test("rejects oversized declared bodies before reading", async () => {
  let reads = 0;
  const body = new ReadableStream({ pull() { reads++; }, cancel() {} });
  await assert.rejects(upload.readUploadBody(new Request("http://localhost", {
    method: "POST", body, duplex: "half", headers: { "Content-Length": String(limits.MAX_UPLOAD_BYTES + 1) },
  })), (error) => error.status === 413);
  assert.ok(reads <= 1);
});

for (const declared of [undefined, "1"]) {
  test(`limits actual streamed bytes with content-length=${declared}`, async () => {
    let cancelled = false;
    let sent = 0;
    const body = new ReadableStream({
      pull(controller) { sent++; controller.enqueue(new Uint8Array(1024 * 1024)); },
      cancel() { cancelled = true; },
    });
    await assert.rejects(upload.readUploadBody(new Request("http://localhost", {
      method: "POST", body, duplex: "half", headers: declared ? { "Content-Length": declared } : {},
    })), (error) => error.status === 413);
    assert.equal(cancelled, true);
    assert.ok(sent <= 6);
  });
}

test("accepts text-only memories and valid diary WebM", async () => {
  assert.equal((await memories.POST(request(memoryForm()))).status, 200);
  const form = memoryForm();
  form.set("video", new File([webm], "clip.webm", { type: "video/webm" }));
  form.set("audio", new File([webm], "audio.webm", { type: "audio/webm" }));
  assert.equal((await memories.POST(request(form))).status, 200);
});

for (const [name, change, status] of [
  ["string pretending to be a file", (f) => f.set("video", "payload"), 400],
  ["empty file", (f) => f.set("audio", audio(Buffer.alloc(0), "audio/webm")), 400],
  ["fake WebM contents", (f) => f.set("video", audio(Buffer.from("<script>bad</script>"), "video/webm")), 415],
  ["wrong diary container", (f) => f.set("audio", audio()), 415],
  ["duplicate media", (f) => { f.append("audio", audio()); f.append("audio", audio()); }, 400],
  ["unexpected field", (f) => f.set("file", audio()), 400],
  ["oversized file", (f) => f.set("video", audio(Buffer.alloc(limits.MAX_MEDIA_FILE_BYTES + 1), "video/webm")), 413],
  ["combined files too large", (f) => { f.set("video", audio(Buffer.alloc(2 * 1024 * 1024), "video/webm")); f.set("audio", audio(Buffer.alloc(2 * 1024 * 1024 - 10000), "audio/webm")); }, 413],
  ["invalid age", (f) => f.set("age", "22abc"), 400],
]) {
  test(`memory rejects ${name} before saving`, async () => {
    const before = writes.length;
    const form = memoryForm(); change(form);
    assert.equal((await memories.POST(request(form))).status, status);
    assert.equal(writes.length, before);
  });
}

test("rejects malformed multipart and JSON null", async () => {
  const malformed = new Request("http://localhost", { method: "POST", body: "broken", headers: { "Content-Type": "multipart/form-data; boundary=test" } });
  assert.equal((await memories.POST(malformed)).status, 400);
  assert.equal((await memories.POST(new Request("http://localhost", { method: "POST", body: "null", headers: { "Content-Type": "application/json" } }))).status, 400);
});

test("valid clone is forwarded once with generated filename", async () => {
  const before = providerCalls.length;
  const response = await clone.POST(request(cloneForm(audio()), "voice-clone"));
  assert.equal(response.status, 200);
  assert.equal(providerCalls.length, before + 1);
  assert.equal(providerCalls.at(-1)[1].body.get("files").name, "sample-1.wav");
});

for (const [name, form, status] of [
  ["string files", () => cloneForm("not a file"), 400],
  ["too many files", () => cloneForm(audio(), audio(), audio(), audio()), 400],
  ["MIME spoof", () => cloneForm(audio(Buffer.from("<html>not audio</html>"))), 415],
  ["MIME/container mismatch", () => cloneForm(audio(wav, "audio/mpeg")), 415],
  ["ID3-only fake MP3", () => cloneForm(audio(Buffer.from("ID3\x04\x00\x00\x00\x00\x00\x00garbage"), "audio/mpeg")), 415],
  ["duplicate name", () => { const f = cloneForm(audio()); f.append("name", "other"); return f; }, 400],
]) {
  test(`clone rejects ${name} without provider calls`, async () => {
    const before = providerCalls.length;
    assert.equal((await clone.POST(request(form(), "voice-clone"))).status, status);
    assert.equal(providerCalls.length, before);
  });
}
