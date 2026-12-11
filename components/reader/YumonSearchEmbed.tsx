import { ExternalIcon } from "@/components/shell/icons";
import type { Post } from "@/lib/posts";

const YUMON_SEARCH_URL = (process.env.NEXT_PUBLIC_YUMON_SEARCH_URL ?? "https://yumon.tunn.dev").replace(/\/$/, "");
const AUTOMAGNICON_URL = "https://github.com/alexthegoodman/automagnicon";

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "for", "with", "in", "on", "of", "to", "from",
  "into", "by", "at", "is", "are", "was", "how", "why", "what", "when", "your",
  "our", "new", "review", "indie", "game", "dev", "log", "part", "building", "build",
]);

export function searchQueryForPost(post: Post): string {
  if (post.product?.name) {
    const tag = post.product.tags.find((t) => t.toLowerCase() !== post.product!.name.toLowerCase());
    return tag ? `${post.product.name} OR ${tag}` : post.product.name;
    // return post.product.name;
  }
  if (post.series) {
    return /rust/i.test(post.series) ? post.series : `${post.series} OR tech news`;
    // return post.series;
  }
  const words = post.title
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));
  const unique = [...new Set(words)].slice(0, 3);
  return unique.length > 0 ? unique.join(" OR ") : "tech news";
}

export function YumonSearchEmbed({ post }: { post: Post }) {
  const query = searchQueryForPost(post);
  const embedSrc = `${YUMON_SEARCH_URL}/search?q=${encodeURIComponent(query)}&embed=1&theme=light`;
  const fullHref = `${YUMON_SEARCH_URL}/search?q=${encodeURIComponent(query)}`;

  return (
    <section aria-label="Yumon Search results and Automagnicon" className="mt-12 flex flex-col gap-4">
      <div className="overflow-hidden border border-line/32 bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/28 px-5 py-2.5 text-[10px] tracking-[0.14em]">
          <span className="flex items-center gap-2 text-ink-300">
            <span className="text-accent" aria-hidden="true">◎</span>
            <span className="font-semibold text-ink-100">NO ALGORITHM SEARCH</span>
            <span className="hidden text-ink-500 sm:inline">· OWN YOUR SEARCH</span>
          </span>
          <a
            href={fullHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-ink-400! transition-colors hover:text-accent!"
          >
            OPEN FULL SEARCH <ExternalIcon size={12} />
          </a>
        </div>
        <iframe
          src={embedSrc}
          title={`Yumon Search results for ${post.title}`}
          loading="lazy"
          className="block h-[440px] w-full border-0 bg-[#f7f7f6]"
        />
      </div>

      <aside aria-label="Automagnicon" className="border border-line/32 bg-panel">
        <div className="flex items-center justify-between gap-3 border-b border-line/28 px-5 py-2 text-[10px] tracking-[0.14em] whitespace-nowrap">
          <span className="text-accent">AUTOMAGNICON</span>
          <span className="text-ink-500">AGENTIC MARKETING</span>
        </div>
        <a
          href={AUTOMAGNICON_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        >
          <div className="min-w-0">
            <div className="font-display text-lg font-bold text-ink-100 group-hover:text-accent">
              Automagnicon
            </div>
            <p className="mt-1 font-display text-sm leading-relaxed text-ink-300">
              Open-source agentic marketing tool that connects to Yumon Search to research product pages and draft in-depth posts.
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-2 text-[11px] tracking-[0.12em] text-accent group-hover:text-ink-100">
            VIEW ON GITHUB <ExternalIcon size={14} />
          </span>
        </a>
      </aside>
    </section>
  );
}
