// Server-side page hit capture: classifies incoming page requests, deduplicates User-Agent
// strings into `server_user_agents`, and increments a compact daily rollup in `server_page_hits`
// keyed by (day, visitorHash, path, uaId) so repeat reloads never balloon storage.
import { createHash } from "node:crypto";
import { userAgentFromString } from "next/server";
import { db } from "@/lib/allegiance/db";
import { device, path as cleanPath, str } from "./ingest";

export type Verdict = "human" | "suspect" | "bot";

const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|headless|phantom|selenium|playwright|puppeteer|curl\/|wget\/|python-requests|python-urllib|httpx|aiohttp|axios\/|node-fetch|undici|go-http-client|java\/|okhttp|libwww|scrapy|feedfetcher|pingdom|uptimerobot|statuscake|datadog|newrelic|checkly|lighthouse|pagespeed|gtmetrix|bytespider|claudebot|anthropic|perplexitybot|ccbot|omgili|amazonbot|petalbot|semrush|ahrefs|mj12bot|dotbot|barkrowler|dataforseo|meta-externalagent|oai-searchbot/i;

const STATIC_EXT_RE =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|mjs|map|woff2?|ttf|eot|json|xml|txt|webmanifest|mp4|webm|mp3|wav|glb|gltf|wasm)$/i;

const SKIP_PREFIX_RE = /^\/(?:api|insights|_next)(?:\/|$)/;

/** Cache ua string -> ServerUserAgent.id to avoid repeated upserts on hot user agents. */
const uaCache = new Map<string, number>();
const MAX_UA_CACHE = 5000;

export function shouldSkipServerHit(pathname: string, method: string, headers: Headers): boolean {
  if (method !== "GET" && method !== "HEAD") return true;
  if (SKIP_PREFIX_RE.test(pathname)) return true;
  if (STATIC_EXT_RE.test(pathname)) return true;
  if (headers.has("next-router-prefetch") || headers.has("x-middleware-prefetch")) return true;
  const purpose = headers.get("purpose") ?? headers.get("sec-purpose") ?? "";
  if (purpose.includes("prefetch") || purpose.includes("preview")) return true;
  return false;
}

export function classifyRequest(
  headers: Headers,
  rawUa: string | null,
): { ua: string; browser: string | null; os: string | null; device: string; verdict: Verdict } {
  const ua = str(rawUa, 256) ?? "(empty)";
  if (ua === "(empty)" || ua.length < 12) {
    return { ua, browser: null, os: null, device: "other", verdict: "bot" };
  }
  const parsed = userAgentFromString(ua);
  const dev = device(parsed.device.type);
  const browser = parsed.browser.name ?? null;
  const os = parsed.os.name ?? null;

  if (parsed.isBot || BOT_UA_RE.test(ua)) {
    return { ua, browser, os, device: dev, verdict: "bot" };
  }

  const fetchMode = headers.get("sec-fetch-mode");
  const accept = headers.get("accept") ?? "";
  const isBrowserLike =
    fetchMode === "navigate" ||
    (accept.includes("text/html") && (ua.startsWith("Mozilla/5.0") || ua.startsWith("Opera/")));

  return {
    ua,
    browser,
    os,
    device: dev,
    verdict: isBrowserLike ? "human" : "suspect",
  };
}

function clientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

function visitorHashForDay(ip: string, ua: string, dayIso: string): string {
  const salt = process.env.ANALYTICS_SALT || process.env.ANALYTICS_PASSWORD || "indie-machine-server-hits";
  return createHash("sha256").update(`${salt}\n${dayIso}\n${ip}\n${ua}`).digest("hex").slice(0, 16);
}

async function resolveUaId(info: ReturnType<typeof classifyRequest>): Promise<number> {
  const cached = uaCache.get(info.ua);
  if (cached !== undefined) return cached;

  const row = await db().serverUserAgent.upsert({
    where: { ua: info.ua },
    update: {},
    create: {
      ua: info.ua,
      browser: info.browser,
      os: info.os,
      device: info.device,
      verdict: info.verdict,
    },
    select: { id: true },
  });

  if (uaCache.size >= MAX_UA_CACHE) uaCache.clear();
  uaCache.set(info.ua, row.id);
  return row.id;
}

export async function recordServerHit(rawPath: string, headers: Headers, now = new Date()): Promise<void> {
  const pathname = cleanPath(rawPath);
  if (!pathname) return;

  const info = classifyRequest(headers, headers.get("user-agent"));
  const dayIso = now.toISOString().slice(0, 10);
  const vHash = visitorHashForDay(clientIp(headers), info.ua, dayIso);
  const uaId = await resolveUaId(info);

  await db().$executeRaw`
    INSERT INTO server_page_hits ("day", "visitorHash", "path", "uaId", "verdict", "views")
    VALUES (${dayIso}::date, ${vHash}, ${pathname}, ${uaId}, ${info.verdict}, 1)
    ON CONFLICT ("day", "visitorHash", "path", "uaId")
    DO UPDATE SET "views" = server_page_hits."views" + 1
  `;
}
