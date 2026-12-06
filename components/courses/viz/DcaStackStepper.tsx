"use client";

import { useState } from "react";
import { HUES, Slider, VizButton, VizFrame } from "./VizFrame";

interface StepEvent {
  label: string;
  outName: string;
  isCoreEntry?: boolean;
}

const TRUNK: StepEvent[] = [
  { label: "Block 0", outName: "out₀" },
  { label: "Block 1", outName: "out₁" },
  { label: "Block 2 (core, pass 1)", outName: "out₂⁽¹⁾", isCoreEntry: true },
  { label: "Block 3 (core, pass 1)", outName: "out₃⁽¹⁾" },
  { label: "Block 2 (core, pass 2)", outName: "out₂⁽²⁾" },
  { label: "Block 3 (core, pass 2)", outName: "out₃⁽²⁾" },
  { label: "Block 4", outName: "out₄" },
  { label: "Block 5", outName: "out₅" },
];

export function DcaStackStepper() {
  const [step, setStep] = useState(4);
  const [k, setK] = useState(2);
  const [prelude, setPrelude] = useState(true);

  let preludeVal: string | null = null;
  const middleItems: string[] = [];
  const recent: string[] = [];

  for (let i = 0; i < step; i++) {
    const ev = TRUNK[i];
    if (prelude && ev.isCoreEntry) {
      const sumBefore = ["input", ...middleItems, ...recent].join(" + ");
      preludeVal = `pin(${sumBefore})`;
    }
    recent.unshift(ev.outName);
    if (recent.length > k) {
      const old = recent.pop()!;
      middleItems.push(old);
    }
  }

  const slots: { name: string; value: string | null; hue: string }[] = [
    { name: "slot 0: input", value: "embed(tokens)", hue: HUES[0] },
  ];
  if (prelude) {
    slots.push({ name: "slot 1: prelude", value: preludeVal, hue: HUES[4] });
  }
  slots.push({
    name: `slot ${prelude ? 2 : 1}: middle`,
    value: middleItems.length ? middleItems.join(" + ") : null,
    hue: HUES[1],
  });
  for (let i = 0; i < k; i++) {
    slots.push({
      name: `slot ${(prelude ? 3 : 2) + i}: recent[${i}]`,
      value: recent[i] ?? null,
      hue: HUES[(2 + i) % HUES.length],
    });
  }

  const nextEv = TRUNK[step];

  return (
    <VizFrame
      label="K-DCA STACK STEPPER"
      caption={
        <>
          Each slot index keeps a fixed meaning. Absent entries are zeros. Once more than <code>k</code> blocks have run, the oldest entry in{" "}
          <code>recent</code> falls into <code>middle</code>.
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="min-w-44 flex-1">
          <Slider label="BLOCKS RUN" value={step} min={0} max={TRUNK.length} onChange={setStep} format={(v) => `${v} / ${TRUNK.length}`} />
        </div>
        <div className="min-w-36 flex-1">
          <Slider label="k (RECENT SLOTS)" value={k} min={1} max={4} onChange={setK} />
        </div>
        <div className="flex flex-wrap gap-2">
          <VizButton onClick={() => setPrelude((p) => !p)} primary={prelude}>
            PRELUDE: {prelude ? "ON" : "OFF"}
          </VizButton>
          <VizButton onClick={() => setStep((s) => Math.min(TRUNK.length, s + 1))}>STEP +1</VizButton>
          <VizButton onClick={() => setStep(0)}>RESET</VizButton>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-400" data-dca-stack-summary>
        <span>
          slots = <strong className="text-ink-100">{slots.length}</strong> (2 + {prelude ? "1 + " : ""}
          {k})
        </span>
        <span>{nextEv ? `Next: ${nextEv.label} → pushes ${nextEv.outName}` : "All 8 steps complete → final GRN mix"}</span>
      </div>

      <div className="grid gap-2" data-dca-stack-slots>
        {slots.map((s) => (
          <div key={s.name} className="flex flex-wrap items-center justify-between gap-2 border border-line/15 bg-panel/30 px-3 py-2 text-xs">
            <span className="font-mono text-ink-300" style={{ color: s.hue }}>
              {s.name}
            </span>
            <span className={`font-mono ${s.value ? "text-ink-100" : "text-ink-500"}`}>{s.value ?? "0 (absent)"}</span>
          </div>
        ))}
      </div>
    </VizFrame>
  );
}
