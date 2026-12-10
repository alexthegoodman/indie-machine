import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBody } from "@/components/media/ChannelHeader";
import { MeshaModelCommandBuilder } from "@/components/mesha/MeshaModelCommandBuilder";
import {
  getMeshaObject,
  getMeshaObjects,
  getRelatedMeshaObjects,
  type MeshaParam,
} from "@/lib/mesha";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMeshaObjects().map((o) => ({
    category: o.categorySlug,
    slug: o.slug,
  }));
}

type Props = { params: Promise<{ category: string; slug: string }> };

function formatRange(p: MeshaParam): string {
  if (p.type === "enum" && p.options?.length) {
    return p.options.join(", ");
  }
  if (p.type === "material") {
    if (p.choices?.length) {
      return p.choices.slice(0, 6).join(", ") + (p.choices.length > 6 ? ` (+${p.choices.length - 6} more)` : "");
    }
    return p.materials?.join(", ") ?? "material preset";
  }
  if (p.type === "bool") return "true | false";
  if (p.min !== undefined && p.max !== undefined) {
    return `${p.min} .. ${p.max}${p.step ? ` (step ${p.step})` : ""}${p.unit ? ` ${p.unit}` : ""}`;
  }
  return p.type;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const obj = getMeshaObject(category, slug);
  if (!obj) return {};

  const title = `${obj.name} (${obj.id}) — Mesha CLI Free 3D Model | ${SITE_NAME}`;
  const description = `${obj.description} ${obj.params.length} procedural parameters, ${obj.presets.length} presets, and GLB export via npx mesha-cli export ${obj.id}.`;

  return {
    title,
    description,
    alternates: { canonical: obj.href },
    openGraph: {
      title,
      description,
      url: obj.href,
      siteName: SITE_NAME,
      type: "article",
      images: [obj.image.src],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [obj.image.src],
    },
  };
}

export default async function MeshaModelPage({ params }: Props) {
  const { category, slug } = await params;
  const obj = getMeshaObject(category, slug);
  if (!obj) notFound();

  const related = getRelatedMeshaObjects(obj, 4);
  const hasMaterialGroup = obj.groups.some((g) => g.id === "materials");

  const paramsByGroup = obj.groups
    .map((g) => ({
      group: g,
      items: obj.params.filter((p) => p.group === g.id),
    }))
    .filter((entry) => entry.items.length > 0);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: `${obj.name} (${obj.id}) — Mesha CLI`,
      description: obj.description,
      image: absoluteUrl(obj.image.src),
      url: absoluteUrl(obj.href),
      author: { "@type": "Organization", name: SITE_NAME },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Mesha", item: absoluteUrl("/mesha") },
        { "@type": "ListItem", position: 2, name: obj.category, item: absoluteUrl(`/mesha/${obj.categorySlug}`) },
        { "@type": "ListItem", position: 3, name: obj.name, item: absoluteUrl(obj.href) },
      ],
    },
  ];

  return (
    <PageBody className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
        <Link href="/mesha" className="hover:underline">
          MESHA
        </Link>
        <span className="text-ink-500">/</span>
        <Link href={`/mesha/${obj.categorySlug}`} className="hover:underline">
          {obj.category}
        </Link>
        <span className="text-ink-500">/</span>
        <span className="text-ink-300">{obj.id}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* Left column: 2x2 variation preview */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-2xl border border-line/12 bg-ink shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={obj.image.src}
              alt={`2x2 procedural variations of ${obj.name} (${obj.id})`}
              width={obj.image.width}
              height={obj.image.height}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {obj.variants.map((v, i) => (
              <div key={v.label} className="rounded-xl border border-line/10 bg-panel px-3 py-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ink-500">
                  Tile {i + 1} · {v.kind}
                </div>
                <div className="truncate text-xs font-medium text-ink-100">{v.label}</div>
                {v.args.length > 0 && (
                  <div className="mt-0.5 truncate font-mono text-[10px] text-ink-400">{v.args.join(" ")}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right column: title, stats, CLI command builder */}
        <div className="space-y-6">
          <div>
            <div className="inline-block rounded-full border border-line/15 bg-panel px-3 py-1 font-mono text-xs text-accent">
              {obj.id}
            </div>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.025em] text-ink-100">
              {obj.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-300">{obj.description}</p>

            {obj.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {obj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-line/10 bg-panel px-2 py-0.5 font-mono text-[11px] text-ink-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-line/10 bg-panel p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-500">Triangles</div>
              <div className="mt-1 font-mono text-base font-semibold text-ink-100">
                {obj.stats.triangles.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border border-line/10 bg-panel p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-500">Parts</div>
              <div className="mt-1 font-mono text-base font-semibold text-ink-100">{obj.stats.parts}</div>
            </div>
            <div className="rounded-xl border border-line/10 bg-panel p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-500">Params</div>
              <div className="mt-1 font-mono text-base font-semibold text-ink-100">{obj.params.length}</div>
            </div>
            <div className="rounded-xl border border-line/10 bg-panel p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-500">Dimensions (m)</div>
              <div className="mt-1 font-mono text-xs font-semibold text-ink-100">
                {obj.stats.dimensions
                  ? `${obj.stats.dimensions.width} × ${obj.stats.dimensions.height} × ${obj.stats.dimensions.depth}`
                  : "—"}
              </div>
            </div>
          </div>

          <MeshaModelCommandBuilder
            id={obj.id}
            slug={obj.slug}
            presets={obj.presets}
            hasMaterialGroup={hasMaterialGroup}
          />

          <div className="rounded-xl border border-line/10 bg-panel p-4 font-mono text-xs text-ink-300">
            <div className="text-[10px] uppercase tracking-wider text-ink-500">Inspect metadata via CLI</div>
            <div className="mt-1 text-ink-100">npx mesha-cli inspect {obj.id} --json</div>
          </div>
        </div>
      </div>

      {/* Presets */}
      {obj.presets.length > 0 && (
        <section className="mt-12 space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink-100">
            Presets ({obj.presets.length})
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {obj.presets.map((preset) => (
              <div key={preset.name} className="rounded-xl border border-line/10 bg-panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-ink-100">{preset.name}</h3>
                  <code className="rounded bg-ink px-2 py-1 font-mono text-[11px] text-accent">
                    --preset &quot;{preset.name}&quot;
                  </code>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(preset.values).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded border border-line/10 bg-ink px-2 py-0.5 font-mono text-[11px] text-ink-300"
                    >
                      {k}={String(v)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Parameters by group */}
      <section className="mt-12 space-y-6">
        <h2 className="font-display text-2xl font-bold text-ink-100">
          Parameters ({obj.params.length})
        </h2>
        {paramsByGroup.map(({ group, items }) => (
          <div key={group.id} className="overflow-hidden rounded-2xl border border-line/10 bg-panel">
            <div className="border-b border-line/10 bg-ink/40 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-accent">
              {group.label} <span className="text-ink-500">(--lock group:{group.id})</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line/10 font-mono text-[11px] uppercase text-ink-500">
                  <tr>
                    <th className="px-4 py-2.5">Param ID</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Default</th>
                    <th className="px-4 py-2.5">Range / Options</th>
                    <th className="px-4 py-2.5">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/8">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-ink/30">
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono font-medium text-ink-100">
                        {p.id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-ink-400">{p.type}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-ink-200">
                        {String(p.default)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-ink-300">{formatRange(p)}</td>
                      <td className="px-4 py-2.5 text-ink-400">{p.description ?? p.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      {/* Material Regions & Rules */}
      {(obj.regions.length > 0 || obj.rules.length > 0) && (
        <section className="mt-12 grid gap-6 md:grid-cols-2">
          {obj.regions.length > 0 && (
            <div className="rounded-2xl border border-line/10 bg-panel p-5">
              <h2 className="font-display text-lg font-bold text-ink-100">Material Regions</h2>
              <p className="mt-1 text-xs text-ink-400">
                Override individual regions with <code className="font-mono text-ink-200">--material &lt;region&gt;=&lt;name&gt;</code>.
              </p>
              <ul className="mt-3 space-y-2">
                {obj.regions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-lg bg-ink px-3 py-2 font-mono text-xs">
                    <span className="text-ink-100">{r.id}</span>
                    <span className="text-ink-400">{r.material}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {obj.rules.length > 0 && (
            <div className="rounded-2xl border border-line/10 bg-panel p-5">
              <h2 className="font-display text-lg font-bold text-ink-100">Validation Rules</h2>
              <p className="mt-1 text-xs text-ink-400">
                Enforced automatically during <code className="font-mono text-ink-200">--vary</code> and{" "}
                <code className="font-mono text-ink-200">--strict</code> exports.
              </p>
              <ul className="mt-3 space-y-1.5">
                {obj.rules.map((rule, idx) => {
                  const text = typeof rule === "string" ? rule : rule.message || rule.check;
                  const check = typeof rule === "string" ? null : rule.check;
                  return (
                    <li key={idx} className="rounded-lg bg-ink px-3 py-2 font-mono text-xs text-ink-300">
                      <div>{text}</div>
                      {check && check !== text && (
                        <div className="mt-0.5 text-[11px] text-ink-500">{check}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Related models */}
      {related.length > 0 && (
        <section className="mt-12 space-y-4">
          <h2 className="font-display text-2xl font-bold text-ink-100">Related Models</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <Link
                key={r.id}
                href={r.href}
                className="group overflow-hidden rounded-2xl border border-line/10 bg-panel transition-all hover:border-accent/40"
              >
                <div className="aspect-square overflow-hidden bg-ink">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.image.src}
                    alt={`2x2 variations of ${r.name}`}
                    width={r.image.width}
                    height={r.image.height}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-accent">{r.category}</div>
                  <div className="mt-0.5 font-display text-base font-semibold text-ink-100 group-hover:text-accent">
                    {r.name}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageBody>
  );
}
