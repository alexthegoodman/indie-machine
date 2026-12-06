// Unit & math check for the DeepCrossAttention course's in-browser layer (lib/courses/tiny-dca.ts).
//   node tests/courses-dca-parity.mjs
import assert from "node:assert/strict";
import * as hf from "hyperfield";
import { DcaStack, dcaSlots, demoBlocks, embedTokens, initGrns, runDcaComparison } from "../lib/courses/tiny-dca.ts";

await hf.init({ backend: "cpu" });

// 1. Plain-residual equivalence at b=1 (b[prelude]=0), w=0
for (const prelude of [false, true]) {
  for (const scoreNorm of [false, true]) {
    const cfg = { k: 2, prelude, scoreNorm };
    assert.equal(dcaSlots(cfg), prelude ? 5 : 4);
    const maxDiff = await hf.scope(async () => {
      const blocks = demoBlocks(4, 8);
      const grns = initGrns(cfg, blocks.length, 8, 0);
      const x = embedTokens(["The", "cat", "sat", "on", "the", "mat"], 8);
      const res = await runDcaComparison(x, blocks, grns, cfg, 1);
      const diff = Array.from(await res.y.sub(res.plainY).abs().data());
      return Math.max(...diff);
    });
    assert.ok(maxDiff < 1e-5, `prelude=${prelude} scoreNorm=${scoreNorm}: maxDiff=${maxDiff}`);
    console.log(`init parity (prelude=${prelude}, scoreNorm=${scoreNorm}): max abs diff ${maxDiff.toExponential(2)}`);
  }
}

// 2. Non-zero w diverges from plain residual stream
const nonZeroDiff = await hf.scope(async () => {
  const cfg = { k: 2, prelude: true, scoreNorm: true };
  const blocks = demoBlocks(4, 8);
  const grns = initGrns(cfg, blocks.length, 8, 0.6);
  const x = embedTokens(["The", "cat", "sat", "on", "the", "mat"], 8);
  const res = await runDcaComparison(x, blocks, grns, cfg, 1);
  const diff = Array.from(await res.y.sub(res.plainY).abs().data());
  return Math.max(...diff);
});
assert.ok(nonZeroDiff > 1e-3, `non-zero w should diverge (got ${nonZeroDiff})`);
console.log(`perturbed w=0.6 max abs diff vs plain: ${nonZeroDiff.toFixed(4)}`);

// 3. DcaStack update() keeps total in sync with input/recent
await hf.scope(async () => {
  const cfg = { k: 2, prelude: false, scoreNorm: true };
  const x = hf.ones([1, 2, 4]);
  const stack = new DcaStack(cfg, x);
  stack.update(hf.ones([1, 2, 4]).mul(3));
  const [g] = stack.stacked();
  const sumSlots = Array.from(await g.sum(2).data());
  assert.ok(sumSlots.every((v) => Math.abs(v - 3) < 1e-6), "update() reflects in stack sum");
});

console.log("All tiny-dca parity checks passed.");
