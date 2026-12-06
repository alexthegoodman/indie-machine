"use client";

import { useState } from "react";
import { HUES, Slider, VizButton, VizFrame } from "./VizFrame";

interface Entry {
  label: string;
  rms: number;
  cosDir: number; // cosine similarity with w
  bDefault: number;
}

const ENTRIES: Entry[] = [
  { label: "input (tied embed)", rms: 0.02, cosDir: 0.85, bDefault: 1.0 },
  { label: "middle (8 blocks sum)", rms: 2.4, cosDir: 0.25, bDefault: 1.0 },
  { label: "recent[1]", rms: 0.65, cosDir: 0.4, bDefault: 1.0 },
  { label: "recent[0] (newest)", rms: 0.8, cosDir: 0.7, bDefault: 1.0 },
];

export function DcaMixExplorer() {
  const [scoreNorm, setScoreNorm] = useState(true);
  const [wMag, setWMag] = useState(1.2);
  const [bInput, setBInput] = useState(1.0);
  const [bMiddle, setBMiddle] = useState(1.0);

  const bs = [bInput, bMiddle, 1.0, 1.0];
  const rows = ENTRIES.map((e, i) => {
    // Score input: either RMS-normalized (rms = 1) or raw (scaled by e.rms).
    const effectiveRms = scoreNorm ? 1.0 : e.rms;
    const rawDot = wMag * e.cosDir * effectiveRms;
    const score = Math.max(0, rawDot);
    const weight = bs[i] + score;
    const contrib = weight * e.rms;
    return { ...e, b: bs[i], score, weight, contrib, hue: HUES[i] };
  });

  const totalContrib = rows.reduce((a, r) => a + Math.abs(r.contrib), 0) || 1;

  return (
    <VizFrame
      label="GRN-V3 MIX & SCORE_NORM"
      caption={
        <>
          <code>mix(G) = Σ Gᵢ · (bᵢ + relu(w · norm(Gᵢ)))</code>. Toggle <code>score_norm</code> off to see why raw dot products ignore small-scale
          tied embeddings when <code>middle</code> has grown large.
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <VizButton onClick={() => setScoreNorm((s) => !s)} primary={scoreNorm}>
          SCORE_NORM: {scoreNorm ? "ON (YUMON)" : "OFF (+RAW)"}
        </VizButton>
        <Slider label="‖w‖ SCORE SCALE" value={wMag} min={0} max={3} step={0.1} onChange={setWMag} format={(v) => v.toFixed(1)} />
        <Slider label="b[input]" value={bInput} min={-0.5} max={2} step={0.1} onChange={setBInput} format={(v) => v.toFixed(1)} />
        <Slider label="b[middle]" value={bMiddle} min={-0.5} max={2} step={0.1} onChange={setBMiddle} format={(v) => v.toFixed(1)} />
      </div>

      <div className="overflow-x-auto" data-dca-mix-table data-score-norm={String(scoreNorm)}>
        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="text-ink-500">
              <th className="pb-1.5 font-normal">slot</th>
              <th className="pb-1.5 font-normal">rms(Gᵢ)</th>
              <th className="pb-1.5 font-normal">bᵢ</th>
              <th className="pb-1.5 font-normal">relu(w·norm)</th>
              <th className="pb-1.5 font-normal">gate bᵢ+score</th>
              <th className="pb-1.5 font-normal">output share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const pct = (Math.abs(r.contrib) / totalContrib) * 100;
              return (
                <tr key={r.label} className="border-t border-line/10">
                  <td className="py-1.5 font-mono" style={{ color: r.hue }}>
                    {r.label}
                  </td>
                  <td className="py-1.5 font-mono text-ink-300">{r.rms.toFixed(2)}</td>
                  <td className="py-1.5 font-mono text-ink-300">{r.b.toFixed(1)}</td>
                  <td className="py-1.5 font-mono text-ink-100" data-slot-score={r.score.toFixed(3)}>
                    {r.score.toFixed(3)}
                  </td>
                  <td className="py-1.5 font-mono text-ink-100" data-slot-weight={r.weight.toFixed(3)}>
                    {r.weight.toFixed(3)}
                  </td>
                  <td className="py-1.5">
                    <span className="inline-flex items-center gap-2">
                      <span className="inline-block h-2 w-20 bg-line/10">
                        <span className="block h-2" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: r.hue }} />
                      </span>
                      <span className="font-mono text-ink-300">{pct.toFixed(1)}%</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </VizFrame>
  );
}
