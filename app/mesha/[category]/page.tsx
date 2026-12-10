import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBody } from "@/components/media/ChannelHeader";
import {
  CATEGORY_BLURBS,
  getMeshaCategories,
  getMeshaCategory,
  getMeshaObjectsByCategory,
} from "@/lib/mesha";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMeshaCategories().map((c) => ({ category: c.slug }));
}

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = getMeshaCategory(slug);
  if (!cat) return {};

  const title = `${cat.name} Free 3D Models — Mesha CLI | ${SITE_NAME}`;
  const description = `${CATEGORY_BLURBS[cat.slug] ?? `Procedural ${cat.name} models in Mesha CLI.`} Browse all ${cat.count} ${cat.name.toLowerCase()} objects with 2x2 variation previews and GLB export commands.`;

  return {
    title,
    description,
    alternates: { canonical: `/mesha/${cat.slug}` },
    openGraph: {
      title,
      description,
      url: `/mesha/${cat.slug}`,
      siteName: SITE_NAME,
      type: "website",
    },
  };
}

export default async function MeshaCategoryPage({ params }: Props) {
  const { category: slug } = await params;
  const cat = getMeshaCategory(slug);
  if (!cat) notFound();

  const objects = getMeshaObjectsByCategory(slug);
  const allCategories = getMeshaCategories();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${cat.name} — Mesha CLI Free 3D Models`,
    description: CATEGORY_BLURBS[cat.slug] ?? `Procedural ${cat.name} models in Mesha CLI.`,
    url: absoluteUrl(`/mesha/${cat.slug}`),
  };

  return (
    <PageBody className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
        <Link href="/mesha" className="hover:underline">
          MESHA
        </Link>
        <span className="text-ink-500">/</span>
        <span>{cat.name}</span>
      </div>

      <section className="mb-8 rounded-2xl border border-line/10 bg-panel p-6 md:p-8">
        <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-ink-100 md:text-4xl">
          {cat.name} Procedural 3D Models
        </h1>
        <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-ink-300">
          {CATEGORY_BLURBS[cat.slug] ?? `All ${cat.count} procedural ${cat.name.toLowerCase()} objects in Mesha CLI.`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <code className="rounded-xl border border-line/15 bg-ink px-3.5 py-2 font-mono text-xs text-ink-100">
            npx mesha-cli list --category {cat.name} --json
          </code>
          <span className="font-mono text-xs text-ink-400">{cat.count} models</span>
        </div>
      </section>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/mesha"
          className="rounded-full border border-line/15 bg-panel px-3.5 py-1.5 font-mono text-xs text-ink-300 hover:border-accent/50 hover:text-ink-100"
        >
          All Categories
        </Link>
        {allCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/mesha/${c.slug}`}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
              c.slug === slug
                ? "bg-accent font-semibold text-white"
                : "border border-line/15 bg-panel text-ink-300 hover:border-accent/50 hover:text-ink-100"
            }`}
          >
            {c.name} ({c.count})
          </Link>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {objects.map((obj) => (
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
              <div className="font-mono text-[10px] tracking-[0.12em] text-ink-500">{obj.id}</div>
              <h2 className="font-display text-lg font-semibold text-ink-100 group-hover:text-accent">
                {obj.name}
              </h2>
              <p className="line-clamp-2 text-xs leading-relaxed text-ink-400">{obj.description}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3 font-mono text-[11px] text-ink-500">
                <span>{obj.params.length} params</span>
                <span>·</span>
                <span>{obj.presets.length} presets</span>
                <span>·</span>
                <span>{obj.stats.triangles.toLocaleString()} tris</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </PageBody>
  );
}
