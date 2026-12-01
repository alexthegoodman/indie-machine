import { CHECKPOINT, serverYumon } from "@/lib/yumon/server";

export const maxDuration = 30;

/** Wakes the model (the first call on a cold instance loads it) and says what is running. */
export async function GET() {
  try {
    const { yumon, loadMs } = await serverYumon();
    return Response.json(
      { checkpoint: CHECKPOINT, variant: yumon.variant, context: yumon.config.max_seq_len, fileBytes: yumon.fileBytes, backend: "cpu", loadMs: Math.round(loadMs) },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
