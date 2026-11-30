"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/client";
import type { BuiltGame } from "@/lib/gherkin-game/emit";

type Tab = "preview" | "code" | "rules";

/**
 * Game-logic Gherkin -> a playable game, for /free-ai/game-logic. Starts on `source` and replaces it
 * whenever the writer sends a new feature (new `stamp`); the reader can edit it and compile again.
 * The compiler (lib/gherkin-game) loads on the first compile. The preview runs the game in a
 * sandboxed iframe: scripts only, opaque origin, and a CSP that blocks every network request.
 */
export function GameCompiler({ source, stamp }: { source: string; stamp: number }) {
  const [gherkin, setGherkin] = useState(source);
  const [out, setOut] = useState<BuiltGame | null>(null);
  const [tab, setTab] = useState<Tab>("preview");
  const [run, setRun] = useState(0);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  async function compile(src: string, edited: boolean) {
    try {
      const { buildGame } = await import("@/lib/gherkin-game/emit");
      const game = buildGame(src);
      if (!game.rules && !game.lines.length) throw new Error("no Background or Scenario steps to build a game from");
      setOut(game);
      setRun((n) => n + 1);
      setError(undefined);
      track("game_logic_compile", {
        lines: game.lines.length,
        matched: game.lines.length - game.unmatched.length,
        rules: game.rules,
        kinds: game.kinds.size,
        edited,
      });
    } catch (e) {
      setOut(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  // The first source compiles in place; each later one (Compile on the writer) scrolls here too.
  useEffect(() => {
    setGherkin(source);
    void compile(source, false);
    if (!first.current) panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    first.current = false;
  }, [source, stamp]);

  const slug = (out?.title ?? "game").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "game";

  async function copy() {
    if (!out) return;
    try {
      await navigator.clipboard.writeText(out.ts);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: the code is still selectable.
    }
  }

  function save(text: string, name: string, type: string) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const btn =
    "inline-flex h-9 cursor-pointer items-center border border-line/28 px-3 text-[11px] tracking-[0.1em] text-ink-300 hover:border-accent hover:text-ink-100 disabled:cursor-default disabled:opacity-40";
  const tabs: { id: Tab; label: string }[] = [
    { id: "preview", label: "PLAY" },
    { id: "code", label: "GAME.TS" },
    { id: "rules", label: "RULES" },
  ];

  return (
    <div ref={panel} className="scroll-mt-6 border border-line/25 bg-panel/10 p-4" data-testid="game-compiler">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[10px] tracking-[0.14em] text-accent">// COMPILE TO A GAME</div>
        <span className="text-[10px] text-ink-500">TypeScript + a playable preview · built here, nothing is sent</span>
      </div>
      <div className="mt-3 grid gap-4 xl:grid-cols-[2fr_3fr]">
        <div className="flex min-w-0 flex-col">
          <label htmlFor="game-compile-src" className="text-[11px] text-ink-400">
            Game logic (edit it, then compile again)
          </label>
          <textarea
            id="game-compile-src"
            value={gherkin}
            onChange={(e) => setGherkin(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void compile(gherkin, gherkin !== source);
              }
            }}
            spellCheck={false}
            rows={22}
            className="mt-2 min-h-[22rem] w-full flex-1 resize-y border border-line/28 bg-ink px-3 py-2.5 font-mono text-[12px] leading-relaxed text-ink-100 focus:border-accent focus:outline-none"
            data-testid="game-compile-src"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void compile(gherkin, gherkin !== source)}
              disabled={!gherkin.trim()}
              className="h-10 cursor-pointer border border-accent px-4 font-display text-xs font-semibold tracking-[0.08em] text-accent hover:bg-accent/10 disabled:cursor-default disabled:opacity-40"
              data-testid="game-compile"
            >
              COMPILE
            </button>
            <span className="text-[10px] text-ink-500">Ctrl+Enter</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex" role="tablist" aria-label="Compiled game">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`h-9 cursor-pointer border-b px-3 text-[11px] tracking-[0.1em] ${tab === t.id ? "border-accent text-accent" : "border-line/20 text-ink-400 hover:text-ink-100"}`}
                  data-testid={`game-tab-${t.id}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {tab === "preview" && (
                <>
                  <button type="button" className={btn} disabled={!out} onClick={() => setRun((n) => n + 1)}>
                    RESTART
                  </button>
                  <button type="button" className={btn} disabled={!out} onClick={() => out && save(out.html, `${slug}.html`, "text/html")}>
                    DOWNLOAD .HTML
                  </button>
                </>
              )}
              {tab === "code" && (
                <>
                  <button type="button" className={btn} disabled={!out} onClick={copy}>
                    {copied ? "COPIED" : "COPY"}
                  </button>
                  <button type="button" className={btn} disabled={!out} onClick={() => out && save(out.ts, `${slug}.ts`, "text/typescript")}>
                    DOWNLOAD .TS
                  </button>
                </>
              )}
            </div>
          </div>
          {tab === "preview" &&
            (out ? (
              <iframe
                key={run}
                title={`Game: ${out.title}`}
                srcDoc={out.html}
                sandbox="allow-scripts"
                referrerPolicy="no-referrer"
                className="mt-2 h-[70vh] min-h-[26rem] w-full flex-1 border border-line/18 bg-[#0b0f17]"
                data-testid="game-preview"
              />
            ) : (
              <div className="mt-2 min-h-[26rem] flex-1 border border-line/18 p-4 text-[12px] text-ink-500">{error ? "" : "Compiling..."}</div>
            ))}
          {tab === "code" && (
            <pre
              className="mt-2 max-h-[70vh] min-h-[26rem] flex-1 overflow-auto border border-line/18 bg-ink/60 p-4 font-mono text-[12px] leading-relaxed text-ink-100"
              data-testid="game-ts"
            >
              {error ? "" : out?.ts ?? "Compiling..."}
            </pre>
          )}
          {tab === "rules" && out && (
            <div className="mt-2 max-h-[70vh] min-h-[26rem] flex-1 overflow-auto border border-line/18 bg-ink/60 p-4 font-mono text-[12px] leading-relaxed" data-testid="game-rules">
              <div className="text-[10px] tracking-[0.14em] text-accent">// WORLD</div>
              <p className="mt-1 text-ink-300">
                {out.spec.w} x {out.spec.h} tiles, seen from {out.spec.view === "side" ? "the side (gravity)" : "above"}
                {out.spec.player.lives !== null && `, ${out.spec.player.lives} lives`}
                {out.spec.player.health !== null && `, ${out.spec.player.health} health`}
                {out.spec.timer !== null && `, ${out.spec.timer} s timer`}
                {` · things: ${[...out.kinds.keys()].join(", ") || "none"}`}
              </p>
              <div className="mt-3 text-[10px] tracking-[0.14em] text-accent">// RULES ({out.rules})</div>
              <ul className="mt-1 space-y-1">
                {out.ruleList.map((r, i) => (
                  <li key={i} className="text-ink-300">
                    <span className="text-ink-100">{r.title || "(untitled)"}</span>
                    <span className="text-ink-500">
                      {" "}
                      · {r.trigger.replace("w.", "on ")}
                      {r.guards.length > 0 && ` if ${r.guards.map((g) => g.key.replace("g.", "")).join(" and ")}`} → {r.effects.map((e) => e.key.replace("t_.", "")).join(", ") || "nothing"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-3 text-[12px] text-red-400" role="alert">
          Could not compile: {error}
        </p>
      )}
      {out && (
        <div className="mt-3 text-[11px] leading-relaxed text-ink-400">
          <p className="font-mono" data-testid="game-compile-report">
            {out.lines.length} lines · {out.lines.length - out.unmatched.length} matched a template · {out.rules} rule{out.rules === 1 ? "" : "s"} ·{" "}
            {out.kinds.size} kind{out.kinds.size === 1 ? "" : "s"} of thing
          </p>
          <p className="mt-1">
            The Background became the game&apos;s SPEC and each Scenario one handler: its When is the trigger, its Given lines are conditions and its
            Then lines are the code that runs. Click the game to give it the keyboard. Lines the compiler does not know are listed below and left out,
            never guessed.
          </p>
          {(out.unmatched.length > 0 || out.notes.length > 0) && (
            <ul className="mt-2 space-y-0.5 font-mono text-[11px]" data-testid="game-compile-notes">
              {out.unmatched.slice(0, 8).map((u, i) => (
                <li key={i}>
                  <span className="text-ink-500">line {u.line}</span> {u.note}: <span className="text-ink-300">{u.text}</span>
                </li>
              ))}
              {out.unmatched.length > 8 && <li className="text-ink-500">and {out.unmatched.length - 8} more</li>}
              {out.notes.slice(0, 4).map((n, i) => (
                <li key={`n${i}`}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
