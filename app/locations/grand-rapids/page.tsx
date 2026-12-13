import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Marquee } from "@/components/experience/Marquee";
import { ProceduralCanvas } from "@/components/experience/ProceduralCanvas";
import { ScrollFx } from "@/components/experience/ScrollFx";
import { TitleBlock } from "@/components/TitleBlock";
import { SectionDivider } from "@/components/SectionDivider";
import { ExternalIcon } from "@/components/shell/icons";
import { introScene, rng, splitTitle, titleScale } from "@/lib/experience";
import { CONTACT_EMAIL, SITE_NAME, absoluteUrl } from "@/lib/site";

const PAGE_PATH = "/locations/grand-rapids";
const PAGE_TITLE = "Affordable AI & ML Services in Grand Rapids, MI";
const PAGE_DESCRIPTION =
  "Affordable AI and ML engineering in Grand Rapids, MI: on-premise or cloud deployment, fine-tuning, and from-scratch training. Fewer tokens, more profits. Speed. Cost. Privacy.";

export const metadata: Metadata = {
  title: `${PAGE_TITLE} | ${SITE_NAME}`,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    title: `${PAGE_TITLE} — ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    siteName: SITE_NAME,
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} — ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    images: ["/opengraph-image"],
  },
};

const INQUIRY_BODY = `Location: Grand Rapids, MI (or West Michigan / Remote)
Task or workflow you want to automate or improve:
Deployment preference (on-premise, cloud, or unsure):
Data you have today (public, synthetic, private, or unsure):
Timeline or target ROI:
`;

const INQUIRY_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  "Grand Rapids AI / ML Inquiry — Indie Machine"
)}&body=${encodeURIComponent(INQUIRY_BODY)}`;

const MARQUEE_WORDS = [
  "Fewer Tokens, More Profits",
  "Speed. Cost. Privacy.",
  "Grand Rapids, MI",
  "On-Premise & Cloud",
  "Fine-Tuning",
  "From-Scratch Training",
  "Concrete ROI",
  "Public, Synthetic & Private Data",
];

const MODEL_TIERS = [
  {
    tag: "NARROW & FAST",
    title: "Task-Specific Models",
    body: "Classifiers, extractors, routers, anomaly detectors, and domain predictors built to run in milliseconds at a fraction of a cent.",
  },
  {
    tag: "ADAPTED OPEN WEIGHTS",
    title: "Fine-Tuning",
    body: "Open-weights models tuned on your domain terminology, schemas, and quality bar so smaller models outperform bloated prompts.",
  },
  {
    tag: "CUSTOM ARCHITECTURE",
    title: "From-Scratch Training",
    body: "Purpose-built models trained from the ground up when off-the-shelf weights don't fit your data modality, latency, or hardware budget.",
  },
  {
    tag: "ONLY WHEN NECESSARY",
    title: "Selective Frontier APIs",
    body: "We mix in frontier APIs only where complex multi-step reasoning genuinely requires them—keeping token burn low and margins high.",
  },
];

const DATA_SOURCES = [
  {
    label: "PUBLIC DATA",
    title: "Open corpora & benchmarks",
    body: "Permissively licensed datasets, domain documentation, and public records give us a strong baseline before you share a single internal file.",
  },
  {
    label: "SYNTHETIC DATA",
    title: "Targeted generation & distillation",
    body: "We generate, filter, and verify synthetic training pairs tailored to your edge cases—turning scarce examples into clean supervision.",
  },
  {
    label: "PRIVATE DATA",
    title: "Your internal records, kept private",
    body: "Logs, tickets, spreadsheets, and domain documents—processed on-premise or in isolated cloud environments with zero third-party retention.",
  },
];

function HeroWords({ text, from, seed }: { text: string; from: number; seed: number }) {
  const next = rng(seed + from);
  const words = text.split(/\s+/).filter(Boolean);
  return words.map((word, i) => (
    <span key={i}>
      <span
        className="exp-word"
        style={{ "--i": from + i, "--d": Math.round(40 + next() * 140) } as CSSProperties}
      >
        <span>{word}</span>
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}

export default function GrandRapidsPage() {
  const scene = introScene({ slug: "grand-rapids-ai-ml-services", kind: "dev" });
  const heroTitle = "Fewer Tokens, More Profits: Speed. Cost. Privacy.";
  const { lead, tail } = splitTitle(heroTitle);
  const leadCount = lead.split(/\s+/).filter(Boolean).length;
  const seedHex = scene.seed.toString(16).padStart(8, "0").slice(0, 6).toUpperCase();
  const { accent, second, deep } = scene.palette;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${absoluteUrl(PAGE_PATH)}#service`,
    name: `${SITE_NAME} — Grand Rapids AI & ML Engineering`,
    description: PAGE_DESCRIPTION,
    url: absoluteUrl(PAGE_PATH),
    email: CONTACT_EMAIL,
    areaServed: {
      "@type": "City",
      name: "Grand Rapids",
      containedInPlace: {
        "@type": "State",
        name: "Michigan",
      },
    },
    serviceType: [
      "On-Premise AI Deployment",
      "Cloud ML Deployment",
      "Model Fine-Tuning",
      "From-Scratch Model Training",
    ],
    provider: { "@id": absoluteUrl("/#organization") },
  };

  return (
    <div className="px-4" style={{ "--color-accent": accent } as CSSProperties}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <ScrollFx slug="locations-grand-rapids" />

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:gap-6">
        <div className="@container min-w-0 flex-1 xl:w-[75%]">
          <header
            data-scroll-p
            data-intro={scene.program}
            className="exp-intro relative isolate mt-5 overflow-hidden border border-line/18"
            style={{
              background: `radial-gradient(120% 90% at 80% 10%, ${deep} 0%, transparent 60%), radial-gradient(90% 80% at 10% 100%, color-mix(in srgb, ${second} 18%, transparent) 0%, transparent 55%), #050608`,
            }}
          >
            <div className="exp-intro-stage absolute inset-0 -z-10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/grand-rapids-skyline.jpg"
                alt="Grand Rapids, Michigan skyline"
                className="h-full w-full object-cover object-center"
              />
              <ProceduralCanvas scene={scene} />
            </div>
            <div className="exp-intro-shade pointer-events-none absolute inset-0 -z-10" />
            <div className="exp-grain pointer-events-none absolute inset-0 -z-10" />

            <div className="relative flex h-full flex-col justify-between p-5 sm:p-8">
              <div className="exp-intro-meta flex items-start justify-between gap-4 text-[10px] tracking-[0.22em] text-ink-300 sm:text-[11px]">
                <span>
                  INDIE MACHINE <span className="text-accent">/</span> GRAND RAPIDS, MI
                </span>
                <span className="text-right">
                  42.9634° N · 85.6681° W
                  <br />
                  <span className="text-ink-500">
                    {scene.program.toUpperCase()} · {seedHex}
                  </span>
                </span>
              </div>

              <div>
                <div className="exp-kicker mb-4 flex items-center gap-3 text-[11px] tracking-[0.22em] text-accent">
                  <span className="h-px w-10 bg-accent" aria-hidden="true" />
                  AFFORDABLE AI &amp; ML SERVICES · WEST MICHIGAN
                </div>
                <h1
                  className={`exp-title exp-title--${titleScale(heroTitle)}`}
                  style={{ "--accent-2": second } as CSSProperties}
                >
                  <HeroWords text={lead} from={0} seed={scene.seed} />
                  {tail && (
                    <span className={`exp-title-tail ${tail.length > 64 ? "exp-title-tail--long" : ""}`}>
                      {" "}
                      <HeroWords text={tail} from={leadCount} seed={scene.seed} />
                    </span>
                  )}
                </h1>
                <div className="exp-intro-meta mt-6 flex flex-wrap items-end justify-between gap-4 text-[11px] tracking-[0.18em] text-ink-300">
                  <span>
                    ON-PREMISE OR CLOUD
                    <span className="mx-2 text-accent">·</span>
                    FINE-TUNING &amp; FROM-SCRATCH TRAINING
                  </span>
                  <span className="exp-scroll-cue flex items-center gap-2 text-ink-400" aria-hidden="true">
                    SCROLL <span className="exp-scroll-line" />
                  </span>
                </div>
              </div>
            </div>
          </header>

          <Marquee words={MARQUEE_WORDS} />

          <div className="mx-auto max-w-[1100px]">
            <div className="mt-5 flex flex-wrap items-center gap-3 border-b border-line/12 pb-5">
              <div className="mr-auto flex min-w-0 items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/8 font-display font-bold text-accent"
                  aria-hidden="true"
                >
                  GR
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-[13px] font-medium text-ink-100">
                    Grand Rapids, MI · AI &amp; ML Engineering
                  </span>
                  <span className="text-[11px] text-ink-400">
                    Fewer tokens, more profits · Speed. Cost. Privacy.
                  </span>
                </span>
              </div>
              <Link
                href="/free-ai"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-line/15 bg-panel px-4 text-xs font-medium tracking-[0.06em] text-ink-100! transition-colors hover:border-accent hover:text-accent!"
              >
                TRY LIVE MODELS
              </Link>
              <a
                href={INQUIRY_HREF}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 font-display text-xs font-semibold tracking-[0.04em] text-ink! transition-colors hover:bg-ink-100"
              >
                INQUIRE NOW <ExternalIcon size={14} />
              </a>
            </div>

            <div className="mt-6">
              <TitleBlock
                cells={[
                  { label: "SPEED", value: "Low-latency local & cloud inference" },
                  { label: "COST", value: "Fewer tokens, concrete ROI" },
                  { label: "PRIVACY", value: "On-premise or isolated cloud", accent: true },
                ]}
              />
            </div>

            <article className="exp-article mt-14 max-w-[820px] min-w-0">
              <p data-scroll-p className="exp-lede">
                We deliver affordable AI and ML services in Grand Rapids, MI—covering on-premise or cloud deployment,
                fine-tuning, and from-scratch training. Instead of burning budget on oversized prompts, we apply the
                right solution for the job to save you money and produce a concrete ROI.
              </p>

              <h2 data-scroll-p data-ghost="MODELS" className="exp-h2">
                <span className="exp-h2-text">All kinds of models, from narrow to broad</span>
              </h2>
              <p className="mt-6 font-display text-base leading-relaxed text-ink-300 md:text-lg">
                Not every problem needs a trillion-parameter chatbot. We build all kinds of models for all kinds of
                tasks—matching the architecture to the job so you get faster responses, lower compute bills, and full
                control over your data. And whenever a complex task truly calls for it, we mix in frontier APIs
                selectively so you only pay for heavy reasoning where it actually moves the needle.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {MODEL_TIERS.map((tier) => (
                  <div
                    key={tier.title}
                    className="rounded-2xl border border-line/12 bg-panel p-5 transition-colors hover:border-accent/40"
                  >
                    <div className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">{tier.tag}</div>
                    <h3 className="mt-2 font-display text-xl font-bold text-ink-100">{tier.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-300">{tier.body}</p>
                  </div>
                ))}
              </div>

              <div data-scroll-p className="exp-interlude">
                <div className="exp-interlude-index">
                  <span className="h-px w-8 bg-accent" aria-hidden="true" />
                  THE STANDARD
                </div>
                <div data-ghost="ROI" className="exp-interlude-stat">
                  FEWER TOKENS.
                </div>
                <p className="mt-4 max-w-xl font-display text-lg leading-relaxed text-ink-200">
                  More profits. Speed, cost, and privacy aren&apos;t trade-offs when you own the right-sized model for
                  your workflow.
                </p>
              </div>

              <h2 data-scroll-p data-ghost="DEPLOY" className="exp-h2">
                <span className="exp-h2-text">On-premise or cloud—built for your stack</span>
              </h2>
              <p className="mt-6 font-display text-base leading-relaxed text-ink-300 md:text-lg">
                Whether your compliance requires keeping every byte inside your own building in West Michigan or you
                want a lean, auto-scaled cloud endpoint under your own account, we deploy where it makes the most
                operational and financial sense.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line/12 bg-panel p-6">
                  <div className="font-mono text-[11px] tracking-[0.14em] text-accent">01 / ON-PREMISE</div>
                  <h3 className="mt-2 font-display text-xl font-bold text-ink-100">Your hardware, zero egress</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-300">
                    Run inference on local GPUs or CPUs inside your network. Sensitive customer, medical, financial, or
                    manufacturing data never leaves your premises, and your monthly bill stays flat.
                  </p>
                </div>
                <div className="rounded-2xl border border-line/12 bg-panel p-6">
                  <div className="font-mono text-[11px] tracking-[0.14em] text-accent">02 / CLOUD</div>
                  <h3 className="mt-2 font-display text-xl font-bold text-ink-100">Dedicated, right-sized compute</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-300">
                    Deploy compact fine-tuned or custom-trained models in your cloud environment with predictable
                    unit economics—mixing in frontier APIs only on the complex edge cases that justify them.
                  </p>
                </div>
              </div>

              <h2 data-scroll-p data-ghost="DATA" className="exp-h2">
                <span className="exp-h2-text">Don&apos;t let data concerns stop you from inquiring</span>
              </h2>
              <p className="mt-6 font-display text-base leading-relaxed text-ink-300 md:text-lg">
                Teams often hesitate to start an AI project because they assume they need millions of labeled rows. In
                practice, data comes from <strong className="text-ink-100">public</strong>,{" "}
                <strong className="text-ink-100">synthetic</strong>, and{" "}
                <strong className="text-ink-100">private</strong> sources—which gives us plenty to work with across a
                wide range of tasks.
              </p>

              <blockquote className="exp-quote">
                <p>
                  Even a few thousand samples can be enough for certain tasks. Don&apos;t let data concerns stop you
                  from inquiring.
                </p>
              </blockquote>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {DATA_SOURCES.map((source) => (
                  <div key={source.label} className="rounded-2xl border border-line/12 bg-panel p-5">
                    <div className="font-mono text-[10px] tracking-[0.16em] text-accent">{source.label}</div>
                    <h3 className="mt-2 font-display text-base font-bold text-ink-100">{source.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-300">{source.body}</p>
                  </div>
                ))}
              </div>

              <h2 data-scroll-p data-ghost="INQUIRE" className="exp-h2">
                <span className="exp-h2-text">Bring us the problem. We&apos;ll scope the ROI.</span>
              </h2>
              <p className="mt-6 font-display text-base leading-relaxed text-ink-300 md:text-lg">
                Tell us what you&apos;re trying to automate, speed up, or bring in-house in Grand Rapids or beyond.
                We&apos;ll recommend the leanest architecture—narrow model, fine-tune, from-scratch build, or hybrid
                frontier API—and give you a straightforward path to measurable ROI.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={INQUIRY_HREF}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 font-display text-xs font-semibold tracking-[0.08em] text-ink! transition-colors hover:bg-ink-100"
                >
                  START AN INQUIRY <ExternalIcon size={14} />
                </a>
                <Link
                  href="/free-ai"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-line/15 bg-panel px-6 font-display text-xs font-semibold tracking-[0.08em] text-ink-100! transition-colors hover:border-accent hover:text-accent!"
                >
                  SEE OUR SMALL-MODEL WORK
                </Link>
              </div>
            </article>

            <div className="mt-16 pb-6">
              <SectionDivider label="GRAND RAPIDS · SPEED · COST · PRIVACY" />
            </div>
          </div>
        </div>

        <aside className="mt-5 w-full shrink-0 xl:sticky xl:top-[5.25rem] xl:w-[25%]">
          <div className="rounded-2xl border border-line/12 bg-panel p-6 shadow-xs">
            <div className="font-mono text-[11px] font-medium tracking-[0.14em] text-accent">
              GRAND RAPIDS, MI
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink-100">
              Speed. Cost. Privacy.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-300">
              Affordable AI / ML engineering built for concrete ROI—fewer tokens, more profits.
            </p>

            <dl className="mt-5 space-y-3 border-t border-line/10 pt-4 text-xs">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-400">DEPLOYMENT</dt>
                <dd className="mt-0.5 font-medium text-ink-100">On-premise or cloud</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-400">MODELING</dt>
                <dd className="mt-0.5 font-medium text-ink-100">
                  Narrow to broad · Fine-tuning · From-scratch
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-400">FRONTIER APIS</dt>
                <dd className="mt-0.5 font-medium text-ink-100">Mixed in only when necessary</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-400">DATA SOURCES</dt>
                <dd className="mt-0.5 font-medium text-ink-100">
                  Public, synthetic &amp; private (a few thousand samples can be enough)
                </dd>
              </div>
            </dl>

            <a
              href={INQUIRY_HREF}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 font-display text-xs font-semibold tracking-[0.06em] text-ink! transition-colors hover:bg-ink-100"
            >
              INQUIRE BY EMAIL <ExternalIcon size={14} />
            </a>
            <p className="mt-3 text-center font-mono text-[11px] text-ink-400">{CONTACT_EMAIL}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
