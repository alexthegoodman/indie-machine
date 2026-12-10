import fs from "fs";
import path from "path";
import matter from "gray-matter";

const NEWS_DIR = path.join(process.cwd(), "content/news");
const FILENAME_RE = /^\d{4}-\d{2}-\d{2}-(.+)\.mdx$/;

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  sourceUrl: string;
  sourceDomain: string;
  image?: string;
  tags: string[];
  content: string;
  excerpt: string;
};

export type NewsSummary = Omit<NewsItem, "content">;

const EXCERPT_LENGTH = 220;

function deriveExcerpt(content: string): string {
  const first = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .find((b) => b && !b.startsWith("#") && !b.startsWith("```"));
  if (!first) return "";
  const plain = first
    .replace(/`{1,3}[^`]*`{1,3}/g, (m) => m.replace(/`/g, ""))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= EXCERPT_LENGTH) return plain;
  const cut = plain.slice(0, EXCERPT_LENGTH);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

function isoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const s = String(value ?? "").trim();
  const match = /^\d{4}-\d{2}-\d{2}/.exec(s);
  return match ? match[0] : s;
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];
}

function readNewsFile(filename: string): NewsItem {
  const raw = fs.readFileSync(path.join(NEWS_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const slug =
    typeof data.slug === "string" && data.slug.trim()
      ? data.slug.trim()
      : FILENAME_RE.exec(filename)?.[1] ?? filename.replace(/\.mdx$/, "");
  const sourceUrl = String(data.source_url ?? data.url ?? "").trim();
  let sourceDomain = String(data.source_domain ?? "").trim();
  if (!sourceDomain && sourceUrl) {
    try {
      sourceDomain = new URL(sourceUrl).hostname.replace(/^www\./, "");
    } catch {
      sourceDomain = "";
    }
  }
  return {
    slug,
    title: String(data.title ?? slug),
    date: isoDate(data.date),
    sourceUrl,
    sourceDomain,
    image: typeof data.image === "string" && data.image.trim() ? data.image.trim() : undefined,
    tags: stringList(data.tags),
    content,
    excerpt: deriveExcerpt(content),
  };
}

export function toNewsSummary(item: NewsItem): NewsSummary {
  const { content: _, ...summary } = item;
  return summary;
}

export function getAllNews(): NewsItem[] {
  if (!fs.existsSync(NEWS_DIR)) return [];
  const items = fs
    .readdirSync(NEWS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map(readNewsFile)
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.slug.localeCompare(b.slug)));
  return items;
}

export function getNewsBySlug(slug: string): NewsItem | undefined {
  return getAllNews().find((n) => n.slug === slug);
}

export function newsByDay(items: NewsSummary[]): { date: string; items: NewsSummary[] }[] {
  const groups = new Map<string, NewsSummary[]>();
  for (const item of items) {
    const list = groups.get(item.date);
    if (list) list.push(item);
    else groups.set(item.date, [item]);
  }
  return Array.from(groups.entries()).map(([date, dayItems]) => ({ date, items: dayItems }));
}

export function relatedNews(item: NewsItem, limit = 4): NewsSummary[] {
  const tags = new Set(item.tags.map((t) => t.toLowerCase()));
  return getAllNews()
    .filter((n) => n.slug !== item.slug)
    .map((n) => {
      let score = n.sourceDomain && n.sourceDomain === item.sourceDomain ? 2 : 0;
      score += n.tags.filter((t) => tags.has(t.toLowerCase())).length;
      return { n, score };
    })
    .sort((a, b) => b.score - a.score || a.n.slug.localeCompare(b.n.slug))
    .slice(0, limit)
    .map(({ n }) => toNewsSummary(n));
}
