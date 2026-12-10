import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "@/components/mdx-components";
import { PageBody } from "@/components/media/ChannelHeader";
import { ExternalIcon } from "@/components/shell/icons";
import { AdSlot } from "@/components/AdSlot";
import { getAllNews, getNewsBySlug, relatedNews } from "@/lib/news";
import { readMinutes, shortDate } from "@/lib/media";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllNews().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getNewsBySlug(slug);
  if (!item) return {};
  const url = `/news/${item.slug}`;
  const ogImages = item.image ? [item.image] : ["/opengraph-image"];
  return {
    title: `${item.title} | Indie Machine`,
    description: item.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: item.title,
      description: item.excerpt,
      url,
      siteName: SITE_NAME,
      type: "article",
      publishedTime: new Date(item.date).toISOString(),
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.excerpt,
      images: ogImages,
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getNewsBySlug(slug);
  if (!item) notFound();

  const related = relatedNews(item);
  const minutes = readMinutes(item.content);

  const { content } = await compileMDX({
    source: item.content,
    components: mdxComponents,
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  const pageUrl = absoluteUrl(`/news/${item.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${pageUrl}#article`,
    headline: item.title,
    description: item.excerpt,
    datePublished: new Date(item.date).toISOString(),
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    image: item.image ? absoluteUrl(item.image) : absoluteUrl("/opengraph-image"),
    author: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/about") },
    publisher: { "@id": absoluteUrl("/#organization") },
    articleSection: "News",
    keywords: item.tags.join(", "),
  };

  return (
    <PageBody>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto max-w-[780px] pb-16">
        <nav aria-label="Breadcrumb" className="text-[11px] tracking-[0.14em] text-ink-500">
          <Link href="/news">NEWS</Link>
          {item.sourceDomain && (
            <>
              {" "}
              <span aria-hidden>/</span> <span>{item.sourceDomain.toUpperCase()}</span>
            </>
          )}
        </nav>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] tracking-[0.06em] text-ink-500">
            <time dateTime={item.date}>{shortDate(item.date)}</time>
            <span aria-hidden>·</span>
            <span>{minutes} min read</span>
            {item.sourceDomain && (
              <>
                <span aria-hidden>·</span>
                <span>{item.sourceDomain}</span>
              </>
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl leading-[1.1] font-bold text-ink-100 md:text-4xl">
            {item.title}
          </h1>
          {item.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-line/24 px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase text-ink-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {item.image && (
          <figure className="mt-6 overflow-hidden border border-line/20 bg-black/20">
            <img
              src={item.image}
              alt={item.title}
              className="block max-h-[420px] w-full object-cover"
            />
          </figure>
        )}

        <article className="mt-8 min-w-0 break-words" data-track-area="News article">
          {content}
        </article>

        {item.sourceUrl && (
          <section aria-label="Source" className="mt-8 border border-line/28 bg-panel/25 p-5">
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 bg-accent px-5 font-display text-[13px] font-semibold tracking-[0.08em] text-ink! hover:bg-ink-100"
            >
              READ ORIGINAL SOURCE <ExternalIcon size={16} />
            </a>
            <div className="mt-3 text-xs text-ink-500">{item.sourceUrl}</div>
          </section>
        )}

        <div className="mt-10">
          <AdSlot placement="sidebar" seed={item.slug} />
        </div>

        {related.length > 0 && (
          <section aria-label="More news" className="mt-10">
            <h2 className="border-b border-dashed border-line/22 pb-2 text-[11px] tracking-[0.14em] text-accent">
              MORE NEWS
            </h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug} className="border border-line/18 bg-panel/25 p-4">
                  <div className="text-[11px] text-ink-500">
                    {r.sourceDomain} · {shortDate(r.date)}
                  </div>
                  <Link
                    href={`/news/${r.slug}`}
                    className="mt-1.5 block font-display text-base leading-snug font-bold text-ink-100! hover:text-accent!"
                  >
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-8 text-[11px] tracking-[0.14em]">
          <Link href="/news">ALL NEWS -&gt;</Link>
        </div>
      </div>
    </PageBody>
  );
}
