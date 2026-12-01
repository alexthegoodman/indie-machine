// Drives tests/yumon-server.feature. No server: the route handlers are imported straight from
// app/api/yumon (Node strips the types; a resolve hook maps "@/..." and extensionless imports
// to the .ts files) and called with Request objects.
// Usage: node tests/yumon-server.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  resolve(spec, ctx, next) {
    let file = null;
    if (spec.startsWith("@/")) file = path.join(ROOT, spec.slice(2));
    else if (spec.startsWith(".") && ctx.parentURL?.endsWith(".ts")) file = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
    if (file && !path.extname(file)) for (const ext of [".ts", ".tsx"]) if (fs.existsSync(file + ext)) return next(pathToFileURL(file + ext).href, ctx);
    return next(file ? pathToFileURL(file).href : spec, ctx);
  },
});

const wake = await import(pathToFileURL(path.join(ROOT, "app/api/yumon/route.ts")).href);
const chat = await import(pathToFileURL(path.join(ROOT, "app/api/yumon/chat/route.ts")).href);

const results = [];
async function scenario(name, fn) {
  const start = performance.now();
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  [PASS] ${name} (${(performance.now() - start).toFixed(0)}ms)`);
  } catch (err) {
    results.push({ name, ok: false });
    console.error(`  [FAIL] ${name}\n`, err);
  }
}

const post = (body) =>
  chat.POST(new Request("http://localhost/api/yumon/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));

async function lines(res) {
  const text = await res.text();
  return text.split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

async function turn(body) {
  const res = await post(body);
  assert.equal(res.status, 200);
  const all = await lines(res);
  const done = all.at(-1);
  assert.ok(done.done, `last line is not done: ${JSON.stringify(done)}`);
  return { res, all, done, streamed: all.slice(0, -1) };
}

console.log("Feature: Yumon on the server");

await scenario("Waking reports the checkpoint", async () => {
  const res = await wake.GET();
  assert.equal(res.status, 200);
  const info = await res.json();
  assert.equal(info.checkpoint, "shinebird-maxfly");
  assert.equal(info.variant, "int8");
  assert.equal(info.backend, "cpu");
  assert.equal(info.context, 512);
  console.log(`    load ${info.loadMs} ms, ${info.fileBytes} bytes`);
});

await scenario("A chat turn streams the reply as NDJSON", async () => {
  const t0 = performance.now();
  const { res, streamed, done } = await turn({ message: "Hi Yumon!" });
  assert.match(res.headers.get("content-type"), /application\/x-ndjson/);
  assert.ok(streamed.length >= 1, "no streamed text lines");
  for (const l of streamed) assert.equal(typeof l.text, "string");
  assert.ok(done.text.length > 0);
  assert.equal(done.text, streamed.at(-1).text);
  assert.ok(done.tokens > 0 && done.msPerToken > 0);
  console.log(`    ${done.tokens} tokens, ${done.msPerToken.toFixed(1)} ms/token, ${(performance.now() - t0).toFixed(0)} ms total: "${done.text}"`);
});

await scenario("Earlier turns and settings are accepted", async () => {
  const body = { message: "what do you like to do?", memories: [{ human: "hi yumon!", yumon: "hi there!" }], temperature: 0, maxTokens: 24 };
  const a = await turn(body);
  assert.equal(a.done.memories, 1);
  assert.ok(a.done.tokens <= 24, `${a.done.tokens} tokens`);
  const b = await turn(body);
  assert.equal(b.done.text, a.done.text);
});

await scenario("Bad requests are refused before the model runs", async () => {
  for (const body of [{ message: "  " }, { message: "x".repeat(2001) }, { message: "hi", memories: "no" }, { message: "hi", topK: 500 }]) {
    const res = await post(body);
    assert.equal(res.status, 400, JSON.stringify(body).slice(0, 60));
    assert.ok((await res.json()).error);
  }
});

await scenario("Requests on one instance take turns", async () => {
  const [a, b] = await Promise.all([turn({ message: "tell me a story", maxTokens: 32 }), turn({ message: "how are you feeling?", maxTokens: 32 })]);
  assert.ok(a.done.text && b.done.text);
});

await scenario("The function trace includes the checkpoint", async () => {
  const config = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
  assert.match(config, /"\/api\/yumon\/\*\*": \["\.\/models\/yumon-shinebird-maxfly-int8\/\*\*"\]/);
  for (const f of ["config.json", "tokenizer.json", "model-int8.safetensors"]) assert.ok(fs.existsSync(path.join(ROOT, "models/yumon-shinebird-maxfly-int8", f)), f);
});

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} scenarios passed`);
process.exit(failed ? 1 : 0);
