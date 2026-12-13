// import { HomeYumon } from "@/components/home/HomeYumon";
// import "./home.css";

// // Most home page visitors come from our other domains for Yumon, so the home page is only Yumon:
// // no app shell (components/shell/AppShell.tsx skips it on "/"), no feed. Crawlers find the posts
// // through the sitemap. The old feed components (components/media/Billboard, HomeFeed) are unused now.
// export default function Home() {
//   return <HomeYumon />;
// }

import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { FreeAiBanner } from "@/components/free-ai/FreeAiBanner";
import { Billboard } from "@/components/media/Billboard";
import { ContinueShelf, HomeFeed } from "@/components/media/HomeFeed";
import { PageBody, ShelfHeader } from "@/components/media/ChannelHeader";
import { Thumb } from "@/components/media/Thumb";
import { ScoreMeter } from "@/components/ScoreMeter";
import { getAllPosts } from "@/lib/posts";
import { toMediaItem, type MediaItem } from "@/lib/media";
import { YumonThreads } from "@/components/free-ai/YumonThreads";

const TOP_COUNT = 5;

function firstWithImage(items: MediaItem[], kind: MediaItem["kind"]) {
  return items.find((i) => i.kind === kind && i.image);
}

export default function Home() {
  const items = getAllPosts().map(toMediaItem);
  const featured = [
    firstWithImage(items, "product"),
    firstWithImage(items, "dev"),
    firstWithImage(items, "game"),
  ].filter((i): i is MediaItem => !!i);
  const topScored = items
    .filter((i) => i.kind === "product" && i.score !== undefined)
    .sort((a, b) => b.score! - a.score!)
    .slice(0, TOP_COUNT);
  const games = items.filter((i) => i.kind === "game").slice(0, 10);

  return (
    <PageBody className="pb-4">
      <h1 className="sr-only">Indie Machine - developer tools tested from source, and a Rust build log</h1>

      {/* <FreeAiBanner /> */}

      {/* To benefit those coming from getfreeai.online, which would be most of the home page visitors, this is included directly */}
      {/* <div className="mb-8">
        <YumonThreads />
      </div> */}

      <Billboard items={featured} />
      <ContinueShelf />

      <div className="mt-8">
        <HomeFeed items={items} />
      </div>

      {topScored.length > 0 && (
        <section aria-label="Top scored" className="mt-16">
          <ShelfHeader kicker="LEADERBOARD" title="Top scored reviews" href="/products?sort=score" linkLabel="FULL LEADERBOARD" />
          <ol className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
            {topScored.map((item, i) => (
              <li
                key={item.slug}
                className="group relative flex flex-col gap-2.5 rounded-2xl border border-line/10 bg-panel p-5 shadow-xs transition-all hover:border-accent/40 hover:shadow-md"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[28px] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-mono text-[15px] font-semibold text-ink-100">{item.score!.toFixed(1)}</span>
                </div>
                <Link
                  href={`/posts/${item.slug}`}
                  className="line-clamp-2 font-display text-[15px] leading-snug font-semibold text-ink-100! after:absolute after:inset-0 after:content-[''] group-hover:text-accent!"
                >
                  {item.title.split(" Review")[0]}
                </Link>
                <ScoreMeter value={item.score!} />
                <p className="line-clamp-2 text-[12px] leading-relaxed text-ink-400">{item.blurb}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {games.length > 0 && (
        <section aria-label="Game announcements" className="mt-16">
          <ShelfHeader
            kicker="CURATED INDIE GAMES"
            title="New games worth a look"
            href="/announcements"
            linkLabel="ALL ANNOUNCEMENTS"
            accent="badge"
          />
          <div className="shelf flex gap-5 overflow-x-auto pb-3">
            {games.map((item) => (
              <article key={item.slug} className="group relative flex w-[280px] shrink-0 flex-col gap-2.5">
                <Thumb item={item} className="shadow-xs transition-all group-hover:border-badge/50 group-hover:shadow-md" />
                <Link
                  href={`/posts/${item.slug}`}
                  className="line-clamp-2 font-display text-[15px] leading-snug font-semibold text-ink-100! after:absolute after:inset-0 after:content-[''] group-hover:text-badge!"
                >
                  {item.title.split(" Announcement")[0]}
                </Link>
                <ul className="flex flex-wrap gap-1.5" aria-label="Impression badges">
                  {item.badges?.slice(0, 2).map((b) => (
                    <li
                      key={b}
                      className="rounded-full border border-badge/35 bg-badge/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-badge uppercase"
                    >
                      ◆ {b}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="mt-16 grid gap-6 xl:grid-cols-2">
        <section aria-label="Free AI" className="flex flex-wrap overflow-hidden rounded-2xl border border-line/10 bg-panel shadow-xs">
          <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-3 p-6 md:p-7">
            <div className="font-mono text-[11px] font-medium tracking-[0.12em] text-accent">FREE AI · NOTHING TO DOWNLOAD</div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink-100">Chat with Yumon, right in your browser</h2>
            <p className="font-display text-[15px] leading-relaxed text-ink-300">
              A 10M-parameter model on a plain CPU, ready the moment the page is. No account, no API key. Your threads
              are saved in your browser, not on our server.
            </p>
            <div className="pt-1">
              <Link
                href="/free-ai"
                className="inline-flex h-11 items-center rounded-full bg-accent px-6 font-display text-[13px] font-semibold tracking-[0.04em] text-white! transition-colors hover:bg-ink-100"
              >
                TRY FREE AI
              </Link>
            </div>
          </div>
          <Link href="/free-ai" tabIndex={-1} aria-hidden="true" className="block max-h-64 min-w-0 flex-[1_1_240px] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/free-ai-yumon-threads.png" alt="" className="h-full w-full object-cover object-left-top" />
          </Link>
        </section>

        <section aria-label="Play games" className="flex flex-wrap overflow-hidden rounded-2xl border border-line/10 bg-panel shadow-xs">
          <div className="flex min-w-0 flex-[999_1_300px] flex-col gap-3 p-6 md:p-7">
            <div className="font-mono text-[11px] font-medium tracking-[0.12em] text-accent">NOW LIVE</div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink-100">Allegiance, our online conquest MMO</h2>
            <p className="font-display text-[15px] leading-relaxed text-ink-300">
              Found a nation and contest territory in a shared world, right in the browser. Built with Babylon.js
              and Cloudflare Durable Objects.
            </p>
            <div className="pt-1">
              <Link
                href="/games"
                className="inline-flex h-11 items-center rounded-full border border-line/15 bg-ink/60 px-6 text-xs font-semibold tracking-[0.08em] text-ink-100! transition-colors hover:border-accent hover:text-accent!"
              >
                PLAY GAMES
              </Link>
            </div>
          </div>
          <Link href="/games" tabIndex={-1} aria-hidden="true" className="block max-h-64 min-w-0 flex-[1_1_240px] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/allegiance-babylon-street.png" alt="" className="h-full w-full object-cover" />
          </Link>
        </section>
      </div>

      <section
        aria-label="Grand Rapids AI and ML services"
        className="mt-10 flex flex-col gap-5 rounded-2xl border border-accent/25 bg-panel p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between md:p-7"
      >
        <div className="max-w-2xl">
          <div className="font-mono text-[11px] font-medium tracking-[0.12em] text-accent">
            GRAND RAPIDS, MI · SPEED. COST. PRIVACY.
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink-100">
            Affordable AI / ML services — fewer tokens, more profits
          </h2>
          <p className="mt-2 font-display text-[15px] leading-relaxed text-ink-300">
            On-premise or cloud deployment, fine-tuning, and from-scratch training for tasks narrow to broad. Concrete
            ROI without bloated API bills.
          </p>
        </div>
        <Link
          href="/locations/grand-rapids"
          className="inline-flex h-11 shrink-0 items-center self-start rounded-full bg-accent px-6 font-display text-[13px] font-semibold tracking-[0.04em] text-ink! transition-colors hover:bg-ink-100 sm:self-center"
        >
          GRAND RAPIDS AI
        </Link>
      </section>

      <AdSlot placement="home" className="mt-14" />
    </PageBody>
  );
}

