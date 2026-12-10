import type { Metadata } from "next";
import { PageBody } from "@/components/media/ChannelHeader";
import { MeshaCatalogBrowser } from "@/components/mesha/MeshaCatalogBrowser";
import { getMeshaCatalog } from "@/lib/mesha";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: `Mesha CLI Free 3D Model Library | ${SITE_NAME}`,
  description:
    "Browse all 93 procedural free 3D models in Mesha CLI with 2x2 variation previews, parameter references, presets, and copy-paste GLB export commands.",
  alternates: { canonical: "/mesha" },
  openGraph: {
    title: `Mesha CLI Free 3D Model Library | ${SITE_NAME}`,
    description:
      "Browse all 93 procedural free 3D models in Mesha CLI with 2x2 variation previews, parameter references, and copy-paste GLB export commands.",
    url: "/mesha",
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function MeshaHubPage() {
  const catalog = getMeshaCatalog();
  const cards = catalog.objects.map((o) => ({
    id: o.id,
    name: o.name,
    category: o.category,
    categorySlug: o.categorySlug,
    href: o.href,
    description: o.description,
    tags: o.tags,
    paramCount: o.params.length,
    presetCount: o.presets.length,
    triangles: o.stats.triangles,
    image: o.image,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Mesha CLI Free 3D Model Library",
    description: `Documentation and 2x2 variation previews for all ${catalog.totalObjects} procedural 3D models in mesha-cli.`,
    url: absoluteUrl("/mesha"),
    mainEntity: {
      "@type": "SoftwareApplication",
      name: "mesha-cli",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      softwareVersion: catalog.cliVersion,
      isAccessibleForFree: true,
      codeRepository: "https://github.com/alexthegoodman/mesha-vite",
    },
  };

  return (
    <PageBody className="pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="mb-8 rounded-2xl border border-line/10 bg-panel p-6 md:p-8">
        <div className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
          // MESHA CLI v{catalog.cliVersion} · PROCEDURAL 3D LIBRARY
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.025em] text-ink-100 md:text-5xl">
          Mesha 3D Model Reference
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-300">
          Every procedural object in <code className="font-mono text-ink-100">mesha-cli</code>, documented with
          2×2 variation previews, parameter ranges, presets, material regions, and ready-to-run GLB export commands.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <code className="rounded-xl border border-line/15 bg-ink px-4 py-2.5 font-mono text-xs text-ink-100">
            npx mesha-cli list
          </code>
          <a
            href="https://mesha.indie-machine.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center rounded-full bg-accent px-5 font-display text-xs font-semibold tracking-[0.04em] text-white! transition-colors hover:bg-ink-100"
          >
            Try Mesha Studio
          </a>
          <a
            href="https://github.com/alexthegoodman/mesha-vite"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center rounded-full border border-line/15 bg-ink/60 px-4 font-mono text-xs text-ink-200! transition-colors hover:border-accent"
          >
            GitHub (MIT)
          </a>
          <span className="font-mono text-xs text-ink-400">
            {catalog.totalObjects} models · {catalog.categories.length} categories · Node 22+
          </span>
        </div>
      </section>

      <MeshaCatalogBrowser objects={cards} categories={catalog.categories} />
    </PageBody>
  );
}
