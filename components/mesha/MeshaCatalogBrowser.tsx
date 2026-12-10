"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export interface MeshaCatalogCardItem {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  href: string;
  description: string;
  tags: string[];
  paramCount: number;
  presetCount: number;
  triangles: number;
  image: { src: string; width: number; height: number };
}

export interface MeshaCategorySummary {
  slug: string;
  name: string;
  count: number;
}

export function MeshaCatalogBrowser({
  objects,
  categories,
}: {
  objects: MeshaCatalogCardItem[];
  categories: MeshaCategorySummary[];
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return objects.filter((obj) => {
      if (activeCategory !== "all" && obj.categorySlug !== activeCategory) return false;
      if (!q) return true;
      const hay = [obj.id, obj.name, obj.category, obj.description, ...obj.tags].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [objects, activeCategory, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-line/10 bg-panel p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
              activeCategory === "all"
                ? "bg-accent font-semibold text-white"
                : "border border-line/15 bg-ink text-ink-300 hover:border-accent/50 hover:text-ink-100"
            }`}
          >
            All ({objects.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                activeCategory === cat.slug
                  ? "bg-accent font-semibold text-white"
                  : "border border-line/15 bg-ink text-ink-300 hover:border-accent/50 hover:text-ink-100"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter models, tags, IDs..."
          aria-label="Filter Mesha models"
          className="w-full rounded-xl border border-line/15 bg-ink px-3.5 py-2 font-mono text-xs text-ink-100 placeholder:text-ink-500 focus:border-accent focus:outline-none sm:w-64"
        />
      </div>

      <div className="flex items-center justify-between font-mono text-xs text-ink-400">
        <span>
          Showing {filtered.length} of {objects.length} procedural models
        </span>
        {activeCategory !== "all" && (
          <Link href={`/mesha/${activeCategory}`} className="text-accent hover:underline">
            Open {categories.find((c) => c.slug === activeCategory)?.name} category page →
          </Link>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line/10 bg-panel p-10 text-center text-sm text-ink-400">
          No models matched &ldquo;{query}&rdquo;. Try clearing the filter.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((obj) => (
            <Link
              key={obj.id}
              href={obj.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line/10 bg-panel transition-all hover:-translate-y-0.5 hover:border-accent/40"
            >
              <div className="aspect-square overflow-hidden bg-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={obj.image.src}
                  alt={`2x2 procedural variations of ${obj.name} (${obj.id})`}
                  width={obj.image.width}
                  height={obj.image.height}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                  <span>{obj.category}</span>
                  <span className="text-ink-500">{obj.id}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-ink-100 group-hover:text-accent">
                  {obj.name}
                </h2>
                <p className="line-clamp-2 text-xs leading-relaxed text-ink-400">
                  {obj.description}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3 font-mono text-[11px] text-ink-500">
                  <span>{obj.paramCount} params</span>
                  <span>·</span>
                  <span>{obj.presetCount} presets</span>
                  <span>·</span>
                  <span>{obj.triangles.toLocaleString()} tris</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
