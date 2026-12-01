// Yumon on the server, for the post chat and /free-ai: yumon-shinebird-maxfly int8 (10.4M params)
// on Hyperfield's CPU backend, inside the /api/yumon route handlers. The checkpoint ships with the
// function (models/, pulled in by outputFileTracingIncludes in next.config.ts), so a cold start
// reads it from disk instead of fetching it. Only app/api/yumon/** imports this.
import fs from "node:fs/promises";
import path from "node:path";
import * as hf from "hyperfield";
import { type Memory, type Yumon, type YumonConfig, fromStateDict } from "./model";
import { type Reply, type ReplyOptions, reply } from "./runtime";

export const CHECKPOINT = "shinebird-maxfly";
const DIR = path.join(process.cwd(), "models", "yumon-shinebird-maxfly-int8");
const WEIGHTS = "model-int8.safetensors";

export type ServerYumon = { yumon: Yumon; loadMs: number };

let loading: Promise<ServerYumon> | null = null;

/** Loads the model once per function instance; a failed load is retried on the next request. */
export function serverYumon(): Promise<ServerYumon> {
  loading ??= (async (): Promise<ServerYumon> => {
    const t0 = performance.now();
    await hf.init({ backend: "cpu" });
    const [configFile, tokenizerFile, bytes] = await Promise.all([
      fs.readFile(path.join(DIR, "config.json"), "utf8"),
      fs.readFile(path.join(DIR, "tokenizer.json"), "utf8"),
      fs.readFile(path.join(DIR, WEIGHTS)),
    ]);
    const config = JSON.parse(configFile).model as YumonConfig;
    const tokenizer = hf.text.Tokenizer.fromJSON(tokenizerFile);
    const model = fromStateDict(config, hf.io.loadSafetensors(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)));
    await hf.sync();
    return { yumon: { model, tokenizer, config, variant: "int8" as const, fileBytes: bytes.byteLength }, loadMs: performance.now() - t0 };
  })().catch((e) => {
    loading = null;
    throw e;
  });
  return loading!;
}

/** One generation at a time per instance: concurrent requests on one Fluid instance wait in line. */
let queue: Promise<unknown> = Promise.resolve();

export function serverReply(prompt: string, memories: Memory[], onText: (text: string) => void, opts: ReplyOptions): Promise<Reply> {
  const turn = queue.then(async () => {
    if (opts.signal?.aborted) throw new Error("aborted");
    const { yumon } = await serverYumon();
    return reply(yumon, prompt, memories, onText, opts);
  });
  queue = turn.catch(() => {});
  return turn;
}
