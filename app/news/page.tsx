import type { Metadata } from "next";
import Link from "next/link";
import { ChannelHeader, PageBody } from "@/components/media/ChannelHeader";
import { ExternalIcon } from "@/components/shell/icons";
import { getAllNews, newsByDay, toNewsSummary } from "@/lib/news";
import { shortDate } from "@/lib/media";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

const DESCRIPTION =
  "Dispatches and breakdowns on AI research, MCP servers, developer tooling, and benchmarks.";

export const metadata: Metadata = {
  title: "AI & Tech News | Indie Machine",
  description: DESCRIPTION,
  alternates: { canonical: "/news", types: { "application/rss+xml": "/news/rss.xml" } },
  openGraph: {
    title: "AI & Tech News",
    description: DESCRIPTION,
    url: "/news",
    siteName: SITE_NAME,
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI & Tech News",
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

export default function NewsPage() {
  const items = getAllNews().map(toNewsSummary);
  const days = newsByDay(items);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "AI & Tech News",
    description: DESCRIPTION,
    url: absoluteUrl("/news"),
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.slice(0, 50).map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/news/${item.slug}`),
        name: item.title,
      })),
    },
  };

  return (
    <PageBody>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ChannelHeader
        kicker="// CHANNEL /news - AI & TECH DISPATCHES"
        title="News"
        blurb="Coverage of new AI research papers, MCP servers, developer tools, and infrastructure releases."
        image={items.find((i) => i.image)?.image}
        stats={[`${items.length} ARTICLES`]}
      />

      <div className="mt-8 pb-16">
        {!items.length ? (
          <p className="py-10 text-ink-400">No news articles yet.</p>
        ) : (
          <div className="flex flex-col gap-10" data-track-area="News feed">
            {days.map(({ date, items: dayItems }) => (
              <section key={date} aria-labelledby={`day-${date}`}>
                <h2
                  id={`day-${date}`}
                  className="border-b border-dashed border-line/22 pb-2 text-[11px] tracking-[0.14em] text-accent"
                >
                  <time dateTime={date}>{shortDate(date).toUpperCase()}</time>
                  <span className="ml-3 text-ink-500">{dayItems.length} ARTICLES</span>
                </h2>
                <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {dayItems.map((item) => (
                    <article
                      key={item.slug}
                      className="flex flex-col border border-line/18 bg-panel/30 transition-colors hover:border-accent/50"
                    >
                      {item.image && (
                        <Link href={`/news/${item.slug}`} className="block aspect-[16/9] overflow-hidden border-b border-line/14 bg-black/20">
                          <img
                            src={item.image}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                          />
                        </Link>
                      )}
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.06em] text-ink-500">
                          {item.sourceDomain && <span>{item.sourceDomain}</span>}
                          {item.sourceDomain && <span aria-hidden>·</span>}
                          <time dateTime={item.date}>{shortDate(item.date)}</time>
                        </div>
                        <h3 className="mt-2 font-display text-lg leading-snug font-bold text-ink-100">
                          <Link href={`/news/${item.slug}`} className="text-ink-100! hover:text-accent!">
                            {item.title}
                          </Link>
                        </h3>
                        <p className="mt-2 flex-1 font-display text-[14px] leading-relaxed text-ink-300">
                          {item.excerpt}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/12 pt-3 text-[11px] tracking-[0.1em]">
                          <Link href={`/news/${item.slug}`}>READ ARTICLE -&gt;</Link>
                          {item.sourceUrl && (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-ink-400! hover:text-accent!"
                            >
                              SOURCE <ExternalIcon size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </PageBody>
  );
}
