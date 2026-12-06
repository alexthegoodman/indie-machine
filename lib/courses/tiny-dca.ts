// A tiny DeepCrossAttention (k-DCA) implementation in Hyperfield, run live in the browser
// by the DeepCrossAttention course. Matches yumon-pet src/brain/dca.rs and hyperfield
// examples/yumon/model.ts (GRN-v3 mix, fixed-slot stack, and plain-residual init).
import * as hf from "hyperfield";
import type { Tensor } from "hyperfield";

const EPS = 1e-6;

export interface DcaConfig {
  k: number;
  prelude: boolean;
  scoreNorm: boolean;
}

export interface DcaGrnWeights {
  b: Tensor; // [slots, width]
  w: Tensor; // [width]
}

export interface TinyBlock {
  wQ: Tensor; // [width, width]
  wK: Tensor; // [width, width]
  wV: Tensor; // [width, width]
  wOut: Tensor; // [width, width]
  wMlp: Tensor; // [width, width]
}

export function dcaSlots(cfg: DcaConfig): number {
  return 2 + (cfg.prelude ? 1 : 0) + cfg.k;
}

export function dcaMix(g: Tensor, gHat: Tensor, b: Tensor, w: Tensor): Tensor {
  const score = gHat.mul(w).sum(-1, true).relu(); // [batch, seq, slots, 1]
  const weights = b.add(score); // [batch, seq, slots, width]
  return g.mul(weights).sum(2); // [batch, seq, width]
}

export function dcaMixWeights(gHat: Tensor, b: Tensor, w: Tensor): Tensor {
  const score = gHat.mul(w).sum(-1, true).relu();
  return b.add(score);
}

export class DcaStack {
  input: Tensor;
  prelude: Tensor | null = null;
  middle: Tensor | null = null;
  recent: Tensor[] = []; // newest first, at most k
  total: Tensor;
  readonly cfg: DcaConfig;

  constructor(cfg: DcaConfig, x: Tensor) {
    this.cfg = cfg;
    this.input = x;
    this.total = x;
  }

  pinPrelude(): void {
    if (this.cfg.prelude) this.prelude = this.total;
  }

  update(next: Tensor): void {
    const delta = next.sub(this.total);
    if (this.recent.length) this.recent[0] = this.recent[0].add(delta);
    else this.input = this.input.add(delta);
    this.total = next;
  }

  push(out: Tensor): void {
    this.total = this.total.add(out);
    this.recent.unshift(out);
    if (this.recent.length > this.cfg.k) {
      const old = this.recent.pop()!;
      this.middle = this.middle ? this.middle.add(old) : old;
    }
  }

  stacked(): [Tensor, Tensor] {
    let zeros: Tensor | undefined;
    const zero = () => (zeros ??= hf.zerosLike(this.input));
    const entries = [this.input];
    if (this.cfg.prelude) entries.push(this.prelude ?? zero());
    entries.push(this.middle ?? zero());
    for (let i = 0; i < this.cfg.k; i++) entries.push(this.recent[i] ?? zero());
    const g = hf.cat(entries.map((e) => e.unsqueeze(2)), 2);
    const gHat = this.cfg.scoreNorm ? g.div(g.square().mean(-1, true).add(EPS).sqrt()) : g;
    return [g, gHat];
  }
}

const rmsNorm = (t: Tensor) => t.div(t.square().mean(-1, true).add(EPS).sqrt());

export function forwardDcaBlock([xq, xk, xv]: [Tensor, Tensor, Tensor], blk: TinyBlock): Tensor {
  const [b, s, d] = xq.shape;
  const q = rmsNorm(xq).matmul(blk.wQ);
  const k = rmsNorm(xk).matmul(blk.wK);
  const v = rmsNorm(xv).matmul(blk.wV);
  const attn = hf.nn.F.scaledDotProductAttention(
    q.reshape([b, s, 1, d]).transpose(1, 2),
    k.reshape([b, s, 1, d]).transpose(1, 2),
    v.reshape([b, s, 1, d]).transpose(1, 2),
    { isCausal: s > 1 },
  )
    .transpose(1, 2)
    .reshape([b, s, d])
    .matmul(blk.wOut);
  const mlpBase = xq.add(attn);
  const mlp = rmsNorm(mlpBase).matmul(blk.wMlp).relu();
  return attn.add(mlp);
}

// ---- Demo weights and runner -----------------------------------------------------------

export const wave = (i: number, seed: number) => Math.sin(seed * 12.9898 + i * 78.233);

export function demoBlocks(steps: number, width = 8): TinyBlock[] {
  const fill = (seed: number, scale = 0.25) =>
    hf.tensor(
      Float32Array.from({ length: width * width }, (_, i) => wave(i, seed) * scale),
      [width, width],
    );
  return Array.from({ length: steps }, (_, i) => ({
    wQ: fill(10 + i * 5 + 1),
    wK: fill(10 + i * 5 + 2),
    wV: fill(10 + i * 5 + 3),
    wOut: fill(10 + i * 5 + 4),
    wMlp: fill(10 + i * 5 + 5),
  }));
}

export function initGrns(cfg: DcaConfig, steps: number, width = 8, wScale = 0): DcaGrnWeights[] {
  const slots = dcaSlots(cfg);
  const bData = Float32Array.from({ length: slots * width }, (_, idx) => (cfg.prelude && Math.floor(idx / width) === 1 ? 0 : 1));
  return Array.from({ length: 3 * steps + 1 }, (_, n) => ({
    b: hf.tensor(bData.slice(), [slots, width]),
    w: hf.tensor(
      Float32Array.from({ length: width }, (_, i) => (wScale === 0 ? 0 : wave(i, 100 + n) * wScale)),
      [width],
    ),
  }));
}

export function embedTokens(words: string[], width = 8): Tensor {
  const data = new Float32Array(words.length * width);
  words.forEach((word, p) => {
    let h = 0;
    for (let i = 0; i < word.length; i++) h = (h * 31 + word.charCodeAt(i)) | 0;
    for (let i = 0; i < width; i++) data[p * width + i] = wave(i, h + p * 0.37) * 0.3;
  });
  return hf.tensor(data, [1, words.length, width]);
}

export interface DcaRunResult {
  y: Tensor;
  plainY: Tensor;
  finalMixWeights: Tensor; // [1, seq, slots, width]
  slotNorms: number[]; // RMS norm of each slot at the last token before final mix
}

export async function runDcaComparison(
  x: Tensor,
  blocks: TinyBlock[],
  grns: DcaGrnWeights[],
  cfg: DcaConfig,
  preludeAt = 1,
): Promise<DcaRunResult> {
  // 1. Plain residual stream
  let xp = x;
  for (const blk of blocks) {
    xp = xp.add(forwardDcaBlock([xp, xp, xp], blk));
  }

  // 2. DCA stack
  const stack = new DcaStack(cfg, x);
  for (let i = 0; i < blocks.length; i++) {
    if (cfg.prelude && i === preludeAt) stack.pinPrelude();
    const [g, gHat] = stack.stacked();
    const mix = (j: number) => dcaMix(g, gHat, grns[3 * i + j].b, grns[3 * i + j].w);
    stack.push(forwardDcaBlock([mix(0), mix(1), mix(2)], blocks[i]));
  }
  const [gFinal, gHatFinal] = stack.stacked();
  const lastGrn = grns[grns.length - 1];
  const y = dcaMix(gFinal, gHatFinal, lastGrn.b, lastGrn.w);
  const finalMixWeights = dcaMixWeights(gHatFinal, lastGrn.b, lastGrn.w);

  // Measure RMS norm of each slot at the last token
  const seq = x.shape[1];
  const slots = dcaSlots(cfg);
  const width = x.shape[2];
  const gData = await gFinal.data();
  const slotNorms: number[] = [];
  const tokenBase = (seq - 1) * slots * width;
  for (let s = 0; s < slots; s++) {
    let ss = 0;
    for (let d = 0; d < width; d++) {
      const v = gData[tokenBase + s * width + d];
      ss += v * v;
    }
    slotNorms.push(Math.sqrt(ss / width));
  }

  return { y, plainY: xp, finalMixWeights, slotNorms };
}
