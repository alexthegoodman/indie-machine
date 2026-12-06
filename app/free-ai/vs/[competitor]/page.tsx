import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionDivider } from "@/components/SectionDivider";
import { STATION } from "@/components/studio/stations";
import { COMPARISONS, getComparisonBySlug } from "@/lib/getfreeai-comparisons";
import { GETFREEAI_URL, getStationSlug } from "@/lib/studio-stations";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPARISONS.map((c) => ({ competitor: c.slug }));
}

type Props = { params: Promise<{ competitor: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { competitor: slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) return {};

  const url = `/free-ai/vs/${item.slug}`;
  return {
    title: `${item.seoTitle} | ${SITE_NAME}`,
    description: item.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      title: `${item.seoTitle} | ${SITE_NAME}`,
      description: item.seoDescription,
      url,
      siteName: SITE_NAME,
      type: "article",
    },
    twitter: {
      card: "summary",
      title: `${item.seoTitle} | ${SITE_NAME}`,
      description: item.seoDescription,
    },
  };
}

export default async function ComparisonPage({ params }: Props) {
  const { competitor: slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: item.seoTitle,
    description: item.seoDescription,
    url: absoluteUrl(`/free-ai/vs/${item.slug}`),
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
          <span>COMPARE</span>
          <span>/</span>
          <span className="uppercase">{item.competitor}</span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold text-ink-100 md:text-5xl">{item.headline}</h1>
        <p className="mt-2 font-mono text-xs text-accent">{item.tagline}</p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-300 md:text-base">{item.summary}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-md">
          <a
            href={GETFREEAI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-yellow-300 bg-yellow-300/10 px-5 py-3 font-semibold text-yellow-500! hover:bg-yellow-600 hover:text-ink!"
          >
            TRY GETFREEAI.ONLINE FREE -&gt;
          </a>
          <a
            href={item.competitorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-line/30 px-4 py-3 text-ink-300 hover:border-line/60 hover:text-ink-100"
          >
            VISIT {item.competitor.toUpperCase()} -&gt;
          </a>
          <Link
            href="/free-ai"
            className="inline-flex items-center gap-2 border border-line/20 px-4 py-3 text-ink-400 hover:border-line/50 hover:text-ink-200"
          >
            &lt;- All Free AI tools
          </Link>
        </div>
      </div>

      <SectionDivider label="SIDE BY SIDE" />

      <div className="px-3 pb-12 sm:px-6 lg:px-8">
        <div className="overflow-x-auto border border-line/25 bg-panel/15">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line/30 bg-ink/50 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-400">
                <th className="p-4">Criterion</th>
                <th className="p-4 text-accent">getfreeai.online</th>
                <th className="p-4 text-ink-200">{item.competitor}</th>
              </tr>
            </thead>
            <tbody>
              {item.rows.map((row) => (
                <tr key={row.criterion} className="border-b border-line/15 last:border-b-0">
                  <td className="p-4 font-mono font-semibold text-ink-200">{row.criterion}</td>
                  <td className="p-4 text-ink-100">{row.getfreeai}</td>
                  <td className="p-4 text-ink-300">{row.competitor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <SectionDivider label="WHEN TO PICK WHICH" />

      <div className="grid gap-6 px-3 pb-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="border border-accent/30 bg-accent/5 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// PICK GETFREEAI.ONLINE WHEN</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">Where Yumon Studio fits best</h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-200">
            {item.chooseGetfreeai.map((point) => (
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
          <div className="text-[11px] tracking-[0.14em] text-ink-400">// PICK {item.competitor.toUpperCase()} WHEN</div>
          <h2 className="mt-2 font-display text-xl font-bold text-ink-100">Where {item.competitor} wins</h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-300">
            {item.chooseCompetitor.map((point) => (
              <li key={point} className="flex gap-2">
                <span className="text-ink-400" aria-hidden="true">
                  -
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="px-3 pb-12 sm:px-6 lg:px-8">
        <div className="border border-line/25 bg-panel/10 p-6">
          <div className="text-[11px] tracking-[0.14em] text-accent">// VERDICT</div>
          <p className="mt-2 text-sm leading-relaxed text-ink-200">{item.verdict}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {item.stations.map((id) => {
              const s = STATION[id];
              return (
                <Link
                  key={id}
                  href={`/free-ai/${getStationSlug(id)}`}
                  className="inline-flex items-center gap-2 border border-line/30 px-3 py-1.5 font-mono text-xs text-ink-200 hover:border-accent hover:text-accent"
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: s.accent }}
                    aria-hidden="true"
                  />
                  {s.name} station -&gt;
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <SectionDivider label="MORE COMPARISONS" />

      <div className="px-3 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COMPARISONS.map((other) => {
            const active = other.slug === item.slug;
            return (
              <Link
                key={other.slug}
                href={`/free-ai/vs/${other.slug}`}
                className={`group block border p-4 transition-colors ${
                  active
                    ? "border-accent bg-accent/10"
                    : "border-line/25 bg-panel/10 hover:border-line/60 hover:bg-panel/25"
                }`}
              >
                <div className="font-mono text-[11px] text-accent">VS {other.competitor.toUpperCase()}</div>
                <div className="mt-1 font-display text-lg font-bold text-ink-100 group-hover:text-accent">
                  {other.headline}
                </div>
                <div className="mt-1 text-xs text-ink-400">{other.tagline}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
