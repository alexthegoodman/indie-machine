import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionDivider } from "@/components/SectionDivider";
import { getComparisonsForStation } from "@/lib/getfreeai-comparisons";
import { ALL_STATIONS, GETFREEAI_URL, getStationBySlug } from "@/lib/studio-stations";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_STATIONS.map((item) => ({ station: item.meta.slug }));
}

type Props = { params: Promise<{ station: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { station: slug } = await params;
  const item = getStationBySlug(slug);
  if (!item) return {};

  const { meta } = item;
  const url = `/free-ai/${meta.slug}`;

  return {
    title: `${meta.seoTitle} | ${SITE_NAME}`,
    description: meta.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: `${meta.seoTitle} | ${SITE_NAME}`,
      description: meta.seoDescription,
      url,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: `${meta.seoTitle} | ${SITE_NAME}`,
      description: meta.seoDescription,
    },
  };
}

export default async function StationPage({ params }: Props) {
  const { station: slug } = await params;
  const item = getStationBySlug(slug);
  if (!item) notFound();

  const { station, meta, index, promptExample, apiRequestBody } = item;
  const comparisons = getComparisonsForStation(station.id);
  const num = String(index + 1).padStart(2, "0");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${station.name} — ${meta.headline}`,
    description: meta.seoDescription,
    url: absoluteUrl(`/free-ai/${meta.slug}`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    sameAs: GETFREEAI_URL,
  };

  return (
    <div className="relative z-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="px-3 pt-8 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] text-accent">
          <Link href="/free-ai" className="hover:underline">
            FREE AI
          </Link>
          <span>/</span>
          <span>STATION {num}</span>
          <span>/</span>
          <span className="uppercase">{meta.category}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ backgroundColor: station.accent }}
            aria-hidden="true"
          />
          
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-400">
            {station.name} · {station.mode === "gherkin" ? "Gherkin continuation" : "Text I/O"}
          </span>
        </div>

        <h1 className="mt-2 font-display text-3xl font-bold text-ink-100 md:text-5xl">{meta.headline}</h1>
        <span className="block font-mono text-md tracking-[0.14em] text-ink-400 mt-3 max-w-[900px]">
          We built these tiny models for the community to prove the capability of small models
          while also enabling creators of modest means to create what they imagine.
        </span>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-300 md:text-base">
          {station.does}. Output: <span className="text-ink-100">{station.output}</span>.
        </p>
        
        <p className="mt-2 font-mono text-xs text-ink-400">{meta.modelNote}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-md">
          <a
            href={GETFREEAI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-yellow-300 bg-yellow-300/10 px-5 py-3 font-semibold text-yellow-500! hover:bg-yellow-600 hover:text-ink!"
          >
            RUN {station.name.toUpperCase()} ON GETFREEAI.ONLINE -&gt;
          </a>
          {meta.internalLink && (
            <Link
              href={meta.internalLink.href}
              className="inline-flex items-center gap-2 border border-line/30 px-4 py-3 text-ink-200 hover:border-line/60 hover:text-ink-100"
            >
              {meta.internalLink.label} -&gt;
            </Link>
          )}
          {comparisons.map((c) => (
            <Link
              key={c.slug}
              href={`/free-ai/vs/${c.slug}`}
              className="inline-flex items-center gap-2 border border-line/30 px-4 py-3 text-ink-200 hover:border-line/60 hover:text-ink-100"
            >
              getfreeai vs {c.competitor} -&gt;
            </Link>
          ))}
          <Link
            href="/free-ai"
            className="inline-flex items-center gap-2 border border-line/20 px-4 py-3 text-ink-400 hover:border-line/50 hover:text-ink-200"
          >
            &lt;- All Free AI tools
          </Link>
        </div>
      </div>

      <SectionDivider label="EXAMPLE INPUT & OUTPUT" />

      <div className="grid gap-6 px-3 pb-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="border border-line/25 bg-panel/15 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// 01 · WHAT YOU PROVIDE</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">Brief &amp; Prompt Shape</h2>

          <div className="mt-4 space-y-3">
            {station.fields.map((f) => (
              <div key={f.key} className="border border-line/20 bg-ink/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-ink-200">{f.label}</span>
                  <span className="font-mono text-[11px] text-ink-400">key: {f.key}</span>
                </div>
                {f.options && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {f.options.map((opt) => (
                      <span
                        key={opt}
                        className="border border-line/30 px-2 py-0.5 font-mono text-[11px] text-ink-300"
                      >
                        {opt}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4">
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-400">
              Exact prompt sent to Yumon
            </div>
            <pre className="overflow-x-auto border border-line/20 bg-ink/60 p-4 font-mono text-xs leading-relaxed text-ink-200">
              {promptExample}
            </pre>
          </div>
        </div>

        <div className="border border-line/25 bg-panel/15 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// 02 · WHAT YOU GET</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">{station.output}</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-400">
            In Yumon Studio at{" "}
            <a
              href={GETFREEAI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              getfreeai.online
            </a>
            , this raw model output is parsed and rendered into an interactive sheet.
          </p>

          <div className="mt-4">
            <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-400">
              Sample model output
            </div>
            <pre className="overflow-x-auto border border-line/20 bg-ink/60 p-4 font-mono text-xs leading-relaxed text-ink-200">
              {meta.sampleOutput}
            </pre>
          </div>
        </div>
      </div>

      <SectionDivider label="DETAILS & API" />

      <div className="grid gap-6 px-3 pb-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="border border-line/25 bg-panel/15 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// WHY THIS STATION</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">Built for one job</h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-300">
            {meta.whyUse.map((point) => (
              <li key={point} className="flex gap-2">
                <span className="text-accent" aria-hidden="true">
                  -
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-line/25 bg-panel/15 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// HONEST LIMITS</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">Where it stops</h2>
          <p className="mt-3 text-xs leading-relaxed text-ink-300">{meta.limitations}</p>
        </div>

        <div className="border border-line/25 bg-panel/15 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// STUDIO API</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">POST /api/studio/run</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-400">
            Call this specialist directly (or stream SSE via <code className="text-ink-200">/api/studio/run/stream</code>):
          </p>
          <pre className="mt-3 overflow-x-auto border border-line/20 bg-ink/60 p-3 font-mono text-[11px] leading-relaxed text-ink-200">
            {JSON.stringify(apiRequestBody, null, 2)}
          </pre>
        </div>
      </div>

      <SectionDivider label="ALL 12 STATIONS" />

      <div className="px-3 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ALL_STATIONS.map((other) => {
            const active = other.station.id === station.id;
            const otherNum = String(other.index + 1).padStart(2, "0");
            return (
              <Link
                key={other.station.id}
                href={`/free-ai/${other.meta.slug}`}
                className={`group block border p-4 transition-colors ${
                  active
                    ? "border-accent bg-accent/10"
                    : "border-line/25 bg-panel/10 hover:border-line/60 hover:bg-panel/25"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span style={{ color: other.station.accent }}>{otherNum}</span>
                  <span className="text-ink-400">{other.meta.category}</span>
                </div>
                <div className="mt-1.5 font-display text-lg font-bold text-ink-100 group-hover:text-accent">
                  {other.station.name}
                </div>
                <div className="mt-1 text-xs text-ink-400">{other.station.does}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
