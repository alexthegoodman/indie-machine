"use client";

import { useEffect, useState } from "react";
import { HUES, Slider, VizButton, VizFrame } from "./VizFrame";

interface LiveOut {
  backend: string;
  ms: number;
  words: string[];
  diffs: number[]; // |y - plainY| per token
  slotNames: string[];
  slotNorms: number[];
  finalWeights: number[]; // mean weight per slot at last token
}

export function LiveDca({ initialWScale = 0.6, showInitPreset = false }: { initialWScale?: number; showInitPreset?: boolean }) {
  const [text, setText] = useState("The cat sat on the mat");
  const [wScale, setWScale] = useState(showInitPreset ? 0 : initialWScale);
  const [prelude, setPrelude] = useState(true);
  const [scoreNorm, setScoreNorm] = useState(true);
  const [out, setOut] = useState<LiveOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const words = text.split(/\s+/).filter(Boolean).slice(0, 16);
    if (!words.length) return;
    (async () => {
      try {
        const [hf, lib] = await Promise.all([import("hyperfield"), import("@/lib/courses/tiny-dca")]);
        const t0 = performance.now();
        const cfg = { k: 2, prelude, scoreNorm };
        const result = await hf.scope(async () => {
          const blocks = lib.demoBlocks(4, 8);
          const grns = lib.initGrns(cfg, blocks.length, 8, wScale);
          const x = lib.embedTokens(words, 8);
          const res = await lib.runDcaComparison(x, blocks, grns, cfg, 1);
          const diffs = await res.y.sub(res.plainY).square().sum(-1).sqrt().data();
          const wMean = await res.finalMixWeights.mean(-1).data(); // [1, seq, slots]
          return { diffs, wMean, slotNorms: res.slotNorms };
        });
        if (!live) return;
        const slots = lib.dcaSlots(cfg);
        const slotNames = ["input", ...(prelude ? ["prelude"] : []), "middle", "recent[0]", "recent[1]"];
        const lastOffset = (words.length - 1) * slots;
        setOut({
          backend: hf.getBackend().name,
          ms: performance.now() - t0,
          words,
          diffs: Array.from(result.diffs),
          slotNames,
          slotNorms: result.slotNorms,
          finalWeights: Array.from(result.wMean.slice(lastOffset, lastOffset + slots)),
        });
        setError(null);
      } catch (e) {
        if (live) setError(String(e));
      }
    })();
    return () => {
      live = false;
    };
  }, [text, wScale, prelude, scoreNorm]);

  return (
    <VizFrame
      label="LIVE DCA (HYPERFIELD, IN THIS PAGE)"
      caption={
        <>
          4 transformer blocks with <code>k = 2</code> running in your browser. At <code>w = 0</code> (with <code>b = 1</code>, <code>b[prelude] = 0</code>),
          DCA equals the plain residual stream to floating-point precision.
        </>
      }
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Tokens to run through DCA"
        className="mb-4 h-10 w-full border border-line/22 bg-panel/40 px-3 text-sm text-ink-100 outline-none focus:border-accent"
      />
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="min-w-44 flex-1">
          <Slider label="w SCORE SCALE" value={wScale} min={0} max={1.5} step={0.1} onChange={setWScale} format={(v) => (v === 0 ? "0 (plain init)" : v.toFixed(1))} />
        </div>
        <VizButton onClick={() => setPrelude((p) => !p)} primary={prelude}>
          PRELUDE: {prelude ? "ON" : "OFF"}
        </VizButton>
        <VizButton onClick={() => setScoreNorm((s) => !s)} primary={scoreNorm}>
          SCORE_NORM: {scoreNorm ? "ON" : "OFF"}
        </VizButton>
      </div>

      {error && <p className="text-sm text-rose-300">Could not run Hyperfield here: {error}</p>}
      {out && (
        <div className="grid gap-4 lg:grid-cols-2" data-live-dca data-backend={out.backend}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="text-ink-500">
                  <th className="pb-1.5 font-normal">pos</th>
                  <th className="pb-1.5 font-normal">word</th>
                  <th className="pb-1.5 font-normal">|y − plain_y|</th>
                </tr>
              </thead>
              <tbody>
                {out.words.map((w, p) => (
                  <tr key={p} className="border-t border-line/10">
                    <td className="py-1.5 text-ink-500">{p}</td>
                    <td className="py-1.5 text-ink-100">{w}</td>
                    <td className="py-1.5 font-mono text-ink-300" data-diff={out.diffs[p].toFixed(5)}>
                      {out.diffs[p].toFixed(5)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="text-ink-500">
                  <th className="pb-1.5 font-normal">final stack slot</th>
                  <th className="pb-1.5 font-normal">rms</th>
                  <th className="pb-1.5 font-normal">mean mix gate</th>
                </tr>
              </thead>
              <tbody>
                {out.slotNames.map((name, i) => (
                  <tr key={name} className="border-t border-line/10">
                    <td className="py-1.5 font-mono" style={{ color: HUES[i % HUES.length] }}>
                      {name}
                    </td>
                    <td className="py-1.5 font-mono text-ink-300">{out.slotNorms[i].toFixed(3)}</td>
                    <td className="py-1.5 font-mono text-ink-100" data-final-gate={out.finalWeights[i].toFixed(3)}>
                      {out.finalWeights[i].toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] text-ink-500">
              Backend: {out.backend} · {out.ms.toFixed(1)} ms
            </p>
          </div>
        </div>
      )}
    </VizFrame>
  );
}
