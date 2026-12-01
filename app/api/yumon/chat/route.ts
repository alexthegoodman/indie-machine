// One Yumon reply, streamed as NDJSON: {"text": "..."} lines with the reply so far, then one
// {"done": true, ...Reply} line, or {"error": "..."}. Message text is never logged or stored.
import type { Memory } from "@/lib/yumon/model";
import { serverReply } from "@/lib/yumon/server";

export const maxDuration = 60;

const MAX_CHARS = 2000;
const MAX_MEMORIES = 64;

type Body = { message: string; memories: Memory[]; temperature?: number; topK?: number; maxTokens?: number };

function num(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) throw new Error(`expected a number from ${min} to ${max}`);
  return v;
}

function parse(body: unknown): Body {
  const b = body as Record<string, unknown> | null;
  const message = typeof b?.message === "string" ? b.message.trim() : "";
  if (!message || message.length > MAX_CHARS) throw new Error(`message must be 1-${MAX_CHARS} characters`);
  const raw = b?.memories ?? [];
  if (!Array.isArray(raw) || raw.length > MAX_MEMORIES) throw new Error(`memories must be a list of at most ${MAX_MEMORIES}`);
  const memories = raw.map((m) => {
    if (typeof m?.human !== "string" || typeof m?.yumon !== "string") throw new Error("each memory needs human and yumon strings");
    return { human: m.human.slice(0, MAX_CHARS), yumon: m.yumon.slice(0, MAX_CHARS) };
  });
  const topK = num(b?.topK, 1, 50);
  const maxTokens = num(b?.maxTokens, 1, 256);
  return {
    message,
    memories,
    temperature: num(b?.temperature, 0, 1.5),
    topK: topK === undefined ? undefined : Math.round(topK),
    maxTokens: maxTokens === undefined ? undefined : Math.round(maxTokens),
  };
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = parse(await request.json());
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 400 });
  }
  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (o: object) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      try {
        const r = await serverReply(body.message, body.memories, (text) => send({ text }), {
          temperature: body.temperature,
          topK: body.topK,
          maxTokens: body.maxTokens,
          signal: request.signal,
        });
        send({ done: true, ...r });
      } catch (e) {
        if (!request.signal.aborted) send({ error: e instanceof Error ? e.message : String(e) });
      } finally {
        try {
          controller.close();
        } catch {
          // The reader went away.
        }
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
