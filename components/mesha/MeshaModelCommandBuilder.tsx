"use client";

import { useState } from "react";

interface PresetItem {
  name: string;
  values: Record<string, unknown>;
}

export function MeshaModelCommandBuilder({
  id,
  slug,
  presets,
  hasMaterialGroup,
}: {
  id: string;
  slug: string;
  presets: PresetItem[];
  hasMaterialGroup: boolean;
}) {
  const [preset, setPreset] = useState<string>("");
  const [vary, setVary] = useState<number>(4);
  const [seed, setSeed] = useState<number>(1);
  const [lockMaterials, setLockMaterials] = useState<boolean>(hasMaterialGroup);
  const [pbr, setPbr] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const parts = ["npx mesha-cli export", id];
  if (preset) parts.push(`--preset "${preset}"`);
  if (vary > 1) {
    parts.push(`--vary ${vary}`, `--seed ${seed}`);
    if (hasMaterialGroup && lockMaterials) parts.push("--lock group:materials");
    parts.push(`--out ./out/${slug}`);
  } else {
    parts.push(`--out ./${slug}.glb`);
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
    <div className="rounded-2xl border border-line/12 bg-panel p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
          // CLI COMMAND BUILDER
        </span>
        <span className="font-mono text-[11px] text-ink-400">0 tokens · MIT · Node 22+</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-xs text-ink-300">
          <span>Preset ({presets.length})</span>
          <select
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            className="rounded-lg border border-line/15 bg-ink px-2.5 py-2 font-mono text-xs text-ink-100"
          >
            <option value="">Default</option>
            {presets.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-ink-300">
          <span>Variations (--vary {vary})</span>
          <input
            type="range"
            min={1}
            max={16}
            value={vary}
            onChange={(e) => setVary(Number(e.target.value))}
            className="mt-2 accent-[var(--color-accent)]"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs text-ink-300">
          <span>Seed</span>
          <input
            type="number"
            min={1}
            max={99999}
            value={seed}
            onChange={(e) => setSeed(Math.max(1, Number(e.target.value) || 1))}
            className="rounded-lg border border-line/15 bg-ink px-2.5 py-2 font-mono text-xs text-ink-100"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-ink-300">
        {hasMaterialGroup && (
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={lockMaterials}
              onChange={(e) => setLockMaterials(e.target.checked)}
              className="accent-[var(--color-accent)]"
            />
            <span>Lock palette (--lock group:materials)</span>
          </label>
        )}
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={pbr}
            onChange={(e) => setPbr(e.target.checked)}
            className="accent-[var(--color-accent)]"
          />
          <span>Embed PBR maps (--pbr)</span>
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line/12 bg-ink px-3.5 py-3">
        <code className="overflow-x-auto whitespace-nowrap font-mono text-xs text-ink-100">
          {cmd}
        </code>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg border border-line/15 bg-panel px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-200 transition-colors hover:border-accent hover:text-accent"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
    </div>
  );
}
