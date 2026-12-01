// The post pages' chat with Yumon, plus the shared bits /free-ai's threads (lib/yumon/threads.ts) use.
// Yumon runs on the server (app/api/yumon, lib/yumon/server.ts), so there is nothing to download:
// the chat is ready on first paint, and the first focus pings the server so a cold function has the
// model loaded by the time the reader hits Enter. The conversation lives at module level, so it
// survives client-side navigation between posts; a reload starts over.
//
// Analytics get counts and timings only, never message text: yumon_load, yumon_message,
// yumon_clear, yumon_open (see lib/analytics/events.ts).
import { track } from "@/lib/analytics/client";
import type { Memory } from "./model";
import { type ServerInfo, reply, wakeServer } from "./remote";

export type Status = "idle" | "loading" | "ready" | "thinking" | "error";
export type Message = { id: number; who: "you" | "yumon" | "error"; text: string; meta?: string };
export type YumonState = {
  status: Status;
  backend?: string;
  /** Context length of the server's checkpoint, in tokens, once the server answered. */
  context?: number;
  messages: Message[];
};

let state: YumonState = { status: "ready", messages: [] };
const listeners = new Set<() => void>();
let waking: Promise<ServerInfo | null> | null = null;
let memories: Memory[] = [];
let nextId = 1;
/** One generation at a time per tab, whichever chat asks. */
let modelBusy = false;

export function claimModel(): boolean {
  if (modelBusy) return false;
  modelBusy = true;
  return true;
}

export function releaseModel() {
  modelBusy = false;
}

function set(patch: Partial<YumonState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

function patchMessage(id: number, patch: Partial<Message>) {
  set({ messages: state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
}

export const yumonStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => state,
};

/** Warms the server once per tab (a cold function loads the model here). A failure is retried next time. */
export function wakeYumon(): Promise<ServerInfo | null> {
  if (waking) return waking;
  const t0 = performance.now();
  waking = wakeServer().then(
    (info) => {
      set({ backend: info.backend, context: info.context });
      track("yumon_load", { ok: true, ms: Math.round(performance.now() - t0), backend: "server" });
      return info;
    },
    (e) => {
      waking = null;
      const msg = e instanceof Error ? e.message : String(e);
      track("yumon_load", { ok: false, ms: Math.round(performance.now() - t0), backend: "server", err: msg.slice(0, 120) });
      return null;
    },
  );
  return waking;
}

/** Send a message. `source` says how it was typed: "input" or "suggestion". */
export async function sendToYumon(text: string, source: "input" | "suggestion" = "input") {
  const prompt = text.trim();
  if (!prompt || state.status === "thinking" || !claimModel()) return;
  const you: Message = { id: nextId++, who: "you", text: prompt };
  const bot: Message = { id: nextId++, who: "yumon", text: "" };
  set({ status: "thinking", messages: [...state.messages, you, bot] });
  const turn = memories.length + 1;
  try {
    const r = await reply(prompt, memories, (t) => patchMessage(bot.id, { text: t }));
    if (!r.text) throw new Error("Yumon returned an empty reply");
    if (r.message !== prompt) patchMessage(you.id, { text: r.message, meta: "shortened to fit Yumon's context" });
    patchMessage(bot.id, { text: r.text, meta: `${r.tokens} tokens · ${r.msPerToken.toFixed(0)} ms/token` });
    memories.push({ human: r.message, yumon: r.text });
    set({ status: "ready" });
    track("yumon_message", {
      ok: true,
      turn,
      source,
      chars: prompt.length,
      tokens: r.tokens,
      msPerToken: Math.round(r.msPerToken * 10) / 10,
      memories: r.memories,
      backend: "server",
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    patchMessage(bot.id, { who: "error", text: `Could not reply: ${msg}` });
    set({ status: "ready" });
    track("yumon_message", { ok: false, turn, source, chars: prompt.length, backend: "server", err: msg.slice(0, 120) });
  } finally {
    releaseModel();
  }
}

export function clearYumon() {
  if (state.status === "thinking") return;
  track("yumon_clear", { turns: memories.length });
  memories = [];
  set({ messages: [] });
}
