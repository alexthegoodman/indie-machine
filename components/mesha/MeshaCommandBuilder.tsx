"use client";

import { useState } from "react";

const OBJECTS = [
  { id: "nature.palm", label: "Tropical Palm", preset: "Windswept" },
  { id: "architecture.river_shrine", label: "River Shrine", preset: "Shrine of the river" },
  { id: "nature.fern", label: "Tree Fern", preset: "Tree fern" },
  { id: "nature.rock", label: "Boulder", preset: "Boulder" },
  { id: "furniture.chair", label: "Chair", preset: "" },
  { id: "street.vending_machine", label: "Cyberpunk Vending", preset: "Cyberpunk neon" },
  { id: "architecture.rust_dome", label: "Rust Dome", preset: "Last sanctuary" },
];

export function MeshaCommandBuilder() {
  const [selected, setSelected] = useState(OBJECTS[0].id);
  const [vary, setVary] = useState(5);
  const [seed, setSeed] = useState(7);
  const [lockMaterials, setLockMaterials] = useState(true);
  const [pbr, setPbr] = useState(false);
  const [copied, setCopied] = useState(false);

  const obj = OBJECTS.find((o) => o.id === selected) ?? OBJECTS[0];
  const parts = ["npx mesha-cli export", obj.id];
  if (obj.preset) parts.push(`--preset "${obj.preset}"`);
  if (vary > 1) {
    parts.push(`--vary ${vary}`, `--seed ${seed}`);
    if (lockMaterials) parts.push("--lock group:materials");
    parts.push(`--out ./out/${obj.id.split(".")[1]}`);
  } else {
    parts.push(`--out ./${obj.id.split(".")[1]}.glb`);
  }
  if (pbr) parts.push("--pbr");
  parts.push("--json");

  const cmd = parts.join(" ");

  async function copy() {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  }

  return (
    <div className="my-8 rounded-xl border border-ink-800 bg-ink-950 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-wider text-ink-400">
          Mesha CLI Command Builder
        </span>
        <span className="font-mono text-xs text-ink-500">0 tokens · MIT · Node 22+</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs text-ink-300">
          <span>Object</span>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="rounded border border-ink-700 bg-ink-900 px-2.5 py-1.5 font-mono text-xs text-ink-100"
          >
            {OBJECTS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label} ({o.id})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-ink-300">
          <span>Variations (--vary {vary})</span>
          <input
            type="range"
            min={1}
            max={12}
            value={vary}
            onChange={(e) => setVary(Number(e.target.value))}
            className="accent-[var(--color-accent)]"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-ink-300">
          <span>Seed</span>
          <input
            type="number"
            min={1}
            max={9999}
            value={seed}
            onChange={(e) => setSeed(Math.max(1, Number(e.target.value) || 1))}
            className="rounded border border-ink-700 bg-ink-900 px-2.5 py-1.5 font-mono text-xs text-ink-100"
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink-300">
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={lockMaterials}
            onChange={(e) => setLockMaterials(e.target.checked)}
          />
          <span>Lock palette (--lock group:materials)</span>
        </label>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={pbr}
            onChange={(e) => setPbr(e.target.checked)}
          />
          <span>Embed PBR maps (--pbr)</span>
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-ink-800 bg-ink-900 px-3 py-2.5">
        <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-ink-100">
          {cmd}
        </code>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded border border-ink-700 px-2.5 py-1 font-mono text-xs text-ink-200 hover:border-accent hover:text-accent"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
    </div>
  );
}
