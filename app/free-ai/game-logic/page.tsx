import type { Metadata } from "next";
import Link from "next/link";
import { SectionDivider } from "@/components/SectionDivider";
import { GameLogicWorkbench } from "@/components/free-ai/GameLogicWorkbench";
import { SITE_NAME } from "@/lib/site";

const YUMON_REPO_URL = "https://github.com/alexthegoodman/yumon-pet";

const TITLE = "Game Logic in Gherkin, Compiled to a Playable Game | Yumon | Indie Machine";
const DESCRIPTION =
  "Write a small 2D game as Gherkin rules (Background = the world, each Scenario = one rule) and compile it to TypeScript you can play in your browser. Yumon, fine-tuned on game logic, can write the rules for you.";

// Unlisted until the game-logic checkpoint is trained and uploaded: not in the sitemap or the
// /free-ai links, and not indexed.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/free-ai/game-logic" },
  robots: { index: false, follow: true },
  openGraph: { title: `Game logic in Gherkin | Yumon | ${SITE_NAME}`, description: DESCRIPTION, url: "/free-ai/game-logic", siteName: SITE_NAME, type: "website" },
};

const FACTS: { label: string; title: string; body: React.ReactNode }[] = [
  {
    label: "// THE IDEA",
    title: "Gherkin that defines, not tests",
    body: (
      <>
        Here a feature file is the game. The Background sets up the world: the arena, the view, the player and the things in it and how they
        move. Each Scenario is one rule: When the player touches a coin, Then the coin disappears and the score goes up. Nothing is tested;
        the rules run.
      </>
    ),
  },
  {
    label: "// THE MODEL",
    title: "One Yumon per domain",
    body: (
      <>
        This Yumon is the 10.4M-parameter Gherkin model fine-tuned again on game logic only: 10,000 generated features (3.8M tokens) across
        nine kinds of game, from collectors and shooters to platformers and breakout. The examples use nouns and names it never saw.
      </>
    ),
  },
  {
    label: "// TO TYPESCRIPT",
    title: "Every line it learned compiles",
    body: (
      <>
        Its training set is written from 86 step templates, and the compiler knows every one: a Background line becomes part of the game&apos;s
        spec, a Scenario becomes a handler on a small runtime. All 10,400 generated features compile with no unknown line. Lines it does not
        know are listed, never guessed.
      </>
    ),
  },
  {
    label: "// IN YOUR BROWSER",
    title: "Nothing leaves this tab",
    body: (
      <>
        The game runs in a sandboxed frame that cannot reach the network. Download it as a single TypeScript file or a standalone HTML page.
        The model, once loaded, runs on WebGPU or the CPU. Usage stats are counts and timings only.
      </>
    ),
  },
];

export default function GameLogicPage() {
  return (
    <div className="relative z-10">
      <div className="px-3 pt-8 sm:px-6 lg:px-8">
        <div className="text-[11px] tracking-[0.14em] text-accent">
          <Link href="/free-ai" className="hover:underline">
            FREE AI
          </Link>{" "}
          / GAME LOGIC
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-100 md:text-4xl">Write a game in Gherkin</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-300">
          Describe a small game as Given/When/Then rules and compile it to TypeScript you can play right here. Start from the example below, edit
          it, or have Yumon write the rules from an opening.
        </p>
      </div>

      <div className="mt-6 px-3 pb-10 sm:px-6 lg:px-8">
        <GameLogicWorkbench />
      </div>

      <SectionDivider label="HOW IT WORKS" />

      <div className="px-6 pb-12 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.title} className="border border-line/25 bg-panel/15 p-6">
              <div className="text-[11px] tracking-[0.14em] text-accent">{f.label}</div>
              <h2 className="mt-2 font-display text-xl font-bold text-ink-100">{f.title}</h2>
              <p className="mt-3 text-xs leading-relaxed text-ink-400">{f.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 pb-16 lg:px-8">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <a
            href={YUMON_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-accent px-4 py-2.5 font-semibold text-accent hover:bg-accent hover:text-ink"
          >
            THE GENERATOR ON GITHUB -&gt;
          </a>
          <Link
            href="/free-ai/gherkin"
            className="inline-flex items-center gap-2 border border-line/30 px-4 py-2.5 text-ink-300 hover:border-line/60 hover:text-ink-100"
          >
            GHERKIN FOR APPS -&gt;
          </Link>
        </div>
      </div>
    </div>
  );
}
