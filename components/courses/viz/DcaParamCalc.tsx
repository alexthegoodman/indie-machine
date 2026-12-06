"use client";

import { useState } from "react";
import { Slider, VizButton, VizFrame } from "./VizFrame";

interface Preset {
  name: string;
  steps: number;
  width: number;
  k: number;
  prelude: boolean;
  totalParamsM: number;
}

const PRESETS: Preset[] = [
  { name: "Yumon 64M", steps: 22, width: 384, k: 2, prelude: true, totalParamsM: 63.73 },
  { name: "Yumon 128M", steps: 28, width: 512, k: 2, prelude: true, totalParamsM: 128.45 },
];

export function DcaParamCalc() {
  const [steps, setSteps] = useState(22);
  const [width, setWidth] = useState(384);
  const [k, setK] = useState(2);
  const [prelude, setPrelude] = useState(true);
  const [totalM, setTotalM] = useState(63.73);

  const slots = 2 + (prelude ? 1 : 0) + k;
  const grns = 3 * steps + 1;
  const params = grns * (slots + 1) * width;
  const pct = (params / (totalM * 1e6)) * 100;
  const f32Kb = (params * 4) / 1024;

  const apply = (p: Preset) => {
    setSteps(p.steps);
    setWidth(p.width);
    setK(p.k);
    setPrelude(p.prelude);
    setTotalM(p.totalParamsM);
  };

  return (
    <VizFrame
      label="DCA PARAMETER CALCULATOR"
      caption="3 mixes (q, k, v) per block application plus 1 final mix, each (slots + 1) × width f32 weights."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <VizButton key={p.name} onClick={() => apply(p)} primary={steps === p.steps && width === p.width}>
            {p.name.toUpperCase()}
          </VizButton>
        ))}
        <VizButton onClick={() => setPrelude((v) => !v)} primary={prelude}>
          PRELUDE: {prelude ? "ON" : "OFF"}
        </VizButton>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Slider label="BLOCK APPLICATIONS" value={steps} min={4} max={48} onChange={setSteps} />
        <Slider label="WIDTH" value={width} min={128} max={2048} step={64} onChange={setWidth} />
        <Slider label="k (RECENT)" value={k} min={1} max={8} onChange={setK} />
      </div>

      <div className="grid gap-3 sm:grid-cols-4" data-dca-param-calc>
        <div className="border border-line/15 bg-panel/30 p-3">
          <div className="text-[10px] tracking-[0.14em] text-ink-500">SLOTS</div>
          <div className="mt-1 font-mono text-lg text-ink-100" data-calc-slots>
            {slots}
          </div>
        </div>
        <div className="border border-line/15 bg-panel/30 p-3">
          <div className="text-[10px] tracking-[0.14em] text-ink-500">GRN MIXES</div>
          <div className="mt-1 font-mono text-lg text-ink-100" data-calc-grns>
            {grns}
          </div>
        </div>
        <div className="border border-line/15 bg-panel/30 p-3">
          <div className="text-[10px] tracking-[0.14em] text-ink-500">DCA PARAMS</div>
          <div className="mt-1 font-mono text-lg text-accent" data-calc-params>
            {params.toLocaleString()}
          </div>
        </div>
        <div className="border border-line/15 bg-panel/30 p-3">
          <div className="text-[10px] tracking-[0.14em] text-ink-500">F32 SIZE / SHARE</div>
          <div className="mt-1 font-mono text-sm text-ink-100">
            {f32Kb.toFixed(0)} KB ({pct.toFixed(2)}%)
          </div>
        </div>
      </div>
    </VizFrame>
  );
}
