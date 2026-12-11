import Link from "next/link";
import { BarList, Card, Kpi } from "@/components/insights/ui";
import { TimeChart, type ChartOverlay } from "@/components/insights/TimeChart";
import { Heatmap } from "@/components/insights/Heatmap";
import { breakdown, heatmap, kpis, liveNow, series, serverSeries, serverTraffic } from "@/lib/analytics/reports";
import { duration, exact, num, pct } from "@/lib/analytics/format";
import { one } from "@/lib/analytics/query";
import type { ViewProps } from "./types";

const METRICS = { visitors: "Visitors", sessions: "Sessions", pageviews: "Page views", events: "Events" } as const;
type Metric = keyof typeof METRICS;

export async function Overview({ q, links, params }: ViewProps) {
  const metric: Metric = (one(params, "metric") as Metric) in METRICS ? (one(params, "metric") as Metric) : "visitors";
  const sua = one(params, "sua")?.trim() || undefined;
  const sverdict = one(params, "sverdict") || "human";
  const sbots = one(params, "sbots") === "1";

  const [k, s, srvSeries, srvTraffic, live, pages, sources, entries, countries, devices, browsers, oses, screens, campaigns, names, outbound, sections, heat] =
    await Promise.all([
      kpis(q),
      series(q),
      serverSeries(q, { ua: sua }),
      serverTraffic(q, { ua: sua, verdict: sverdict }),
      liveNow(),
      breakdown(q, "path", { name: "pageview" }),
      breakdown(q, "source"),
      breakdown(q, "entry"),
      breakdown(q, "country"),
      breakdown(q, "device"),
      breakdown(q, "browser"),
      breakdown(q, "os"),
      breakdown(q, "screen"),
      breakdown(q, "utm_campaign"),
      breakdown(q, "name", { limit: 20 }),
      breakdown(q, "prop.host", { name: "outbound_click" }),
      breakdown(q, "section", { name: "pageview" }),
      heatmap(q),
    ]);
  const total = k.now.visitors;
  const { now, prev } = k;

  const showServerOverlay = q.grain !== "hour" && (metric === "visitors" || metric === "pageviews");
  const srvMap = new Map(srvSeries.map((p) => [p.t, p]));
  const overlays: ChartOverlay[] = showServerOverlay
    ? [
        {
          label: sua ? "Server (human-like, filtered UA)" : "Server (human-like)",
          color: "#38bdf8",
          points: s.now.map((p) => {
            const row = srvMap.get(p.t);
            return { t: p.t, v: metric === "visitors" ? (row?.humanVisitors ?? 0) : (row?.humanPageviews ?? 0) };
          }),
        },
        ...(sbots
          ? [
              {
                label: "Server (flagged / bot)",
                color: "#f59e0b",
                dashed: true,
                points: s.now.map((p) => {
                  const row = srvMap.get(p.t);
                  return { t: p.t, v: metric === "visitors" ? (row?.flaggedVisitors ?? 0) : (row?.flaggedPageviews ?? 0) };
                }),
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8">
        <div className="min-w-0 border border-accent/40 bg-accent/5 px-4 py-3" title="Visitors with any event in the last 5 minutes">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-accent uppercase">
            <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> Live now
          </div>
          <div className="mt-1 font-display text-2xl font-semibold text-ink-100 tabular-nums">{exact(live.visitors)}</div>
          <div className="mt-0.5 truncate text-[11px] text-ink-500">{live.pages[0] ? `top: ${live.pages[0].path}` : "nobody right now"}</div>
        </div>
        <Kpi label="Visitors" value={num(now.visitors)} now={now.visitors} prev={prev.visitors} hint="Distinct browsers" />
        <Kpi label="New visitors" value={num(now.newVisitors)} now={now.newVisitors} prev={prev.newVisitors} hint="First event ever falls in this range" />
        <Kpi label="Sessions" value={num(now.sessions)} now={now.sessions} prev={prev.sessions} />
        <Kpi label="Page views" value={num(now.pageviews)} now={now.pageviews} prev={prev.pageviews} />
        <Kpi label="Engaged / session" value={duration(now.avgEngagedMs)} now={now.avgEngagedMs} prev={prev.avgEngagedMs} hint="Visible, in-use time on the page" />
        <Kpi label="Pages / session" value={now.pagesPerSession.toFixed(2)} now={now.pagesPerSession} prev={prev.pagesPerSession} />
        <Kpi label="Bounce rate" value={pct(now.bounceRate)} now={now.bounceRate} prev={prev.bounceRate} invert hint="Sessions with a single page view" />
      </div>

      <Card
        title={METRICS[metric]}
        note={
          q.grain === "hour" && (metric === "visitors" || metric === "pageviews")
            ? "Server-side hits are bucketed by day; switch to 7D or longer to see the server-side overlay."
            : undefined
        }
        action={
          <nav aria-label="Chart measure" className="flex flex-wrap items-center gap-3">
            {(metric === "visitors" || metric === "pageviews") && q.grain !== "hour" && (
              <Link
                href={links.with({ sbots: sbots ? undefined : "1" })}
                className={sbots ? "text-[#f59e0b]!" : "text-ink-500! hover:text-ink-100!"}
              >
                {sbots ? "HIDE BOTS" : "SHOW BOTS"}
              </Link>
            )}
            {(Object.keys(METRICS) as Metric[]).map((m) => (
              <Link key={m} href={links.with({ metric: m === "visitors" ? undefined : m })} aria-current={m === metric ? "true" : undefined} className={m === metric ? "text-accent!" : "text-ink-500! hover:text-ink-100!"}>
                {METRICS[m].toUpperCase()}
              </Link>
            ))}
          </nav>
        }
      >
        <TimeChart
          label={METRICS[metric]}
          grain={q.grain}
          points={s.now.map((p) => ({ t: p.t, v: p[metric] }))}
          prev={s.prev.map((p) => ({ t: p.t, v: p[metric] }))}
          overlays={overlays}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <Card title="Top pages" action={<Link href={links.view("content")}>ALL CONTENT -&gt;</Link>}>
          <BarList rows={pages} dim="path" links={links} total={total} step={(k) => `p:${k}`} />
        </Card>
        <Card title="Sources" note="Referring site of the session; direct includes apps and private links.">
          <BarList rows={sources} dim="source" links={links} total={total} />
        </Card>
        <Card title="Landing pages">
          <BarList rows={entries} dim="entry" links={links} total={total} />
        </Card>
        <Card title="Sections">
          <BarList rows={sections} dim="section" links={links} total={total} />
        </Card>
        <Card title="Countries" action={<Link href={links.view("map")}>MAP -&gt;</Link>} note={countries.every((r) => r.key === null) ? "Countries come from Vercel's edge headers, so local runs have none." : undefined}>
          <BarList rows={countries} dim="country" links={links} total={total} />
        </Card>
        <Card title="UTM campaigns" note="utm_campaign on the landing URL. ?ref= counts as a UTM source.">
          <BarList rows={campaigns} dim="utm_campaign" links={links} total={total} empty="No tagged campaigns in this range." />
        </Card>
        <Card title="Devices">
          <BarList rows={devices} dim="device" links={links} total={total} />
        </Card>
        <Card title="Browsers">
          <BarList rows={browsers} dim="browser" links={links} total={total} />
        </Card>
        <Card title="Operating systems">
          <BarList rows={oses} dim="os" links={links} total={total} />
        </Card>
        <Card title="Screen widths">
          <BarList rows={screens} dim="screen" links={links} total={total} />
        </Card>
        <Card title="Outbound clicks" note="Hosts visitors left for. Share is of all visitors in range." action={<Link href={links.view("breakdown", { a: "prop.href", name: "outbound_click" })}>BY URL -&gt;</Link>}>
          <BarList rows={outbound} dim="prop.host" links={links} total={total} step={(k) => `e:outbound_click:host=${k}`} empty="No outbound clicks in this range." />
        </Card>
        <Card title="Events" action={<Link href={links.view("events")}>EXPLORE -&gt;</Link>}>
          <BarList rows={names} dim="name" links={links} metric="events" step={(k) => `e:${k}`} />
        </Card>
      </div>

      <Card
        title="Server-side traffic"
        note="Daily per-visitor page rollups captured at the server proxy (excludes prefetches & static assets)."
        action={
          <div className="flex flex-wrap items-center gap-3">
            {(["human", "suspect", "bot", "all"] as const).map((v) => (
              <Link
                key={v}
                href={links.with({ sverdict: v === "human" ? undefined : v })}
                className={sverdict === v ? "text-[#38bdf8]!" : "text-ink-500! hover:text-ink-100!"}
              >
                {v.toUpperCase()}
              </Link>
            ))}
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-[12px]">
            <span className="text-[#38bdf8]">
              Human-like: <strong>{exact(srvTraffic.totals.humanVisitors)}</strong> visitors ·{" "}
              <strong>{exact(srvTraffic.totals.humanPageviews)}</strong> views
            </span>
            <span className="text-ink-400">
              Suspect: <strong>{exact(srvTraffic.totals.suspectVisitors)}</strong> ·{" "}
              <strong>{exact(srvTraffic.totals.suspectPageviews)}</strong> views
            </span>
            <span className="text-[#f59e0b]">
              Bot: <strong>{exact(srvTraffic.totals.botVisitors)}</strong> ·{" "}
              <strong>{exact(srvTraffic.totals.botPageviews)}</strong> views
            </span>
            <form method="get" action="/insights" className="ml-auto flex flex-wrap items-center gap-1.5">
              {links.hidden(["sua"]).map(([k, v], i) => (
                <input key={`${k}-${i}`} type="hidden" name={k} value={v} />
              ))}
              <input
                type="text"
                name="sua"
                defaultValue={sua ?? ""}
                placeholder="Filter User-Agent (e.g. *iPhone*)"
                aria-label="Filter server-side User-Agent"
                className="h-8 w-64 border border-line/28 bg-ink px-2 text-[11px] text-ink-100 focus:border-accent focus:outline-none"
              />
              <button className="h-8 cursor-pointer border border-line/28 px-2.5 text-[11px] text-ink-300 hover:border-accent hover:text-accent">
                FILTER UA
              </button>
              {sua && (
                <Link href={links.with({ sua: undefined })} className="px-1.5 text-[11px] text-ink-500! hover:text-accent!">
                  CLEAR
                </Link>
              )}
            </form>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <div className="mb-2 text-[11px] tracking-[0.08em] text-ink-500 uppercase">User Agents ({sverdict})</div>
              {srvTraffic.userAgents.length === 0 ? (
                <p className="text-[12px] text-ink-500">No server-side hits recorded for this filter yet.</p>
              ) : (
                <ul className="space-y-1.5 text-[12px]">
                  {srvTraffic.userAgents.map((r) => (
                    <li key={`${r.ua}-${r.verdict}`} className="flex items-center justify-between gap-3 border-b border-line/10 pb-1">
                      <Link
                        href={links.with({ sua: r.ua })}
                        title={r.ua}
                        className="min-w-0 truncate text-ink-200! hover:text-[#38bdf8]!"
                      >
                        {r.ua}
                      </Link>
                      <span className="shrink-0 tabular-nums text-ink-400">
                        {exact(r.visitors)}v · {exact(r.pageviews)}p
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <div className="mb-2 text-[11px] tracking-[0.08em] text-ink-500 uppercase">Pages viewed ({sverdict})</div>
              {srvTraffic.pages.length === 0 ? (
                <p className="text-[12px] text-ink-500">No pages recorded for this filter yet.</p>
              ) : (
                <ul className="space-y-1.5 text-[12px]">
                  {srvTraffic.pages.map((r) => (
                    <li key={r.path} className="flex items-center justify-between gap-3 border-b border-line/10 pb-1">
                      <Link href={links.filter("path", r.path)} className="min-w-0 truncate text-ink-200! hover:text-accent!">
                        {r.path}
                      </Link>
                      <span className="shrink-0 tabular-nums text-ink-400">
                        {exact(r.visitors)}v · {exact(r.pageviews)}p
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card title="When people visit" note="Sessions with a page view, by weekday and hour.">
        <Heatmap cells={heat} tz={q.tz} />
      </Card>
    </div>
  );
}
