// The browser side of the server Yumon (app/api/yumon): same reply() contract as lib/yumon/runtime.ts,
// so the post chat and /free-ai threads don't care where the model runs.
import type { Memory } from "./model";
import type { Reply, ReplyOptions } from "./runtime";

export type ServerInfo = { checkpoint: string; variant: string; context: number; fileBytes: number; backend: string };

export async function wakeServer(): Promise<ServerInfo> {
  const res = await fetch("/api/yumon", { cache: "no-store" });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`);
  return body as ServerInfo;
}

/** Aborting `signal` stops the request; the reply so far comes back with stopped: true. */
export async function reply(prompt: string, memories: Memory[], onText: (text: string) => void, opts: ReplyOptions = {}): Promise<Reply> {
  const { signal, ...settings } = opts;
  let text = "";
  try {
    const res = await fetch("/api/yumon/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: prompt, memories, ...settings }),
      signal,
    });
    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `HTTP ${res.status}`);
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += value;
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.error) throw new Error(msg.error);
        if (msg.done) return msg as Reply;
        text = msg.text;
        onText(text);
      }
    }
    throw new Error("the reply ended early");
  } catch (e) {
    if (signal?.aborted) return { text, message: prompt, tokens: 0, msPerToken: 0, memories: memories.length, stopped: true };
    throw e;
  }
}
