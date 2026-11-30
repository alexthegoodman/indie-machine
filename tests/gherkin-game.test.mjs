// Drives tests/gherkin-game.feature: the game-logic Gherkin compiler and runtime in lib/gherkin-game,
// under Node (no server, no browser).
//
//   node tests/gherkin-game.test.mjs
//
// YUMON: the yumon-pet checkout (default ../yumon-pet), for scripts/gherkin/game_logic.mjs and the
//   generated sets training-cache/gherkin-game{,-test}/units.jsonl. Scenarios that need a missing
//   file say SKIP.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { compileGame, matchLine } from "../lib/gherkin-game/compile.ts";
import { buildGame } from "../lib/gherkin-game/emit.ts";
import { Game } from "../lib/gherkin-game/runtime.ts";
import { STARTER_GAME } from "../lib/gherkin-game/examples.ts";
import { COLORS, DIRS, EDGES, KEYS, PLACES, SHAPES, SIZES, STEP_TEMPLATES, STRENGTHS, singularize } from "../lib/gherkin-game/templates.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const YUMON = process.env.YUMON ?? path.join(ROOT, "..", "yumon-pet");
const GEN = path.join(YUMON, "scripts", "gherkin", "game_logic.mjs");
const TRAIN = path.join(YUMON, "training-cache", "gherkin-game", "units.jsonl");
const TEST = path.join(YUMON, "training-cache", "gherkin-game-test", "units.jsonl");

const results = [];
async function scenario(name, fn) {
  const start = performance.now();
  try {
    const skipped = await fn();
    results.push({ name, ok: true });
    console.log(`  [${skipped ? "SKIP" : "PASS"}] ${name} (${(performance.now() - start).toFixed(0)}ms)${skipped ? ` - ${skipped}` : ""}`);
  } catch (err) {
    results.push({ name, ok: false });
    console.error(`  [FAIL] ${name}\n`, err);
  }
}
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : null);
const train = read(TRAIN);
const test = read(TEST);

// Sample slot values, one per closed slot; nouns are free.
const SAMPLE = { n: "3", m: "4", thing: "lantern", things: "lanterns", thing2: "beetle", a_thing: "a lantern", a_thing2: "a beetle",
  color: COLORS[2], a_color: `an ${COLORS[1]}`, shape: SHAPES[1], place: PLACES[0], edge: EDGES[1], key: KEYS[0], size: SIZES[2], strength: STRENGTHS[1], dir: DIRS[0],
  sound: "ding", text: "well done" };
const GUARDS = new Set(["g.carrying", "g.not_carrying", "g.powered", "g.not_powered", "g.score_least", "g.on_ground"]);
const sectionOf = (key) => (key.startsWith("w.") ? "trigger" : key.startsWith("t_.") ? "effect" : GUARDS.has(key) ? "guard" : "setup");
const fill = (tpl) => tpl.replace(/\{(\w+)\}/g, (_, s) => SAMPLE[s]).toLowerCase();
const expected = (tpl) => {
  const out = {};
  for (const [, s] of tpl.matchAll(/\{(\w+)\}/g)) out[s] = s.startsWith("a_") ? SAMPLE[s].replace(/^an? /, "") : SAMPLE[s];
  return out;
};

await scenario("Every step template is understood in its own section", () => {
  const keys = Object.keys(STEP_TEMPLATES);
  assert.ok(keys.length >= 80, `only ${keys.length} templates`);
  for (const key of keys) {
    const tpl = STEP_TEMPLATES[key];
    const section = sectionOf(key);
    const m = matchLine(fill(tpl), section);
    assert.ok(m, `${key}: "${fill(tpl)}" matched nothing as ${section}`);
    assert.equal(m.key, key, `"${fill(tpl)}" matched ${m.key}`);
    assert.deepEqual(m.slots, expected(tpl), key);
    const line = fill(tpl);
    const feature = section === "setup" ? `feature: t\n  background:\n    given ${line}\n  scenario: r\n    when the game starts\n    then the player wins`
      : section === "guard" ? `feature: t\n  scenario: r\n    given ${line}\n    when the game starts\n    then the player wins`
      : section === "trigger" ? `feature: t\n  scenario: r\n    when ${line}\n    then the player wins`
      // Effects that name a thing get a trigger with that thing in hand, as the generator writes them.
      : `feature: t\n  scenario: r\n    when the player touches a lantern\n    then ${line}`;
    const g = compileGame(feature);
    assert.deepEqual(g.unmatched, [], `${key} in a one-rule game`);
    assert.equal(g.rules, 1, key);
  }
});

await scenario("The compiler's plural rules agree with the generator", async () => {
  if (!fs.existsSync(GEN)) return `no ${GEN}`;
  const gen = await import(pathToFileURL(GEN).href);
  const words = ["coins", "berries", "batteries", "boxes", "torches", "bushes", "glass panes", "gold coins", "keys", "wolves", "rubies", "buss", "ufos", "acid drops"];
  for (const w of words) assert.equal(singularize(w), gen.singularize(w), w);
  for (const [k, v] of Object.entries(gen.STEPS)) if (/^(g|w|t_)\./.test(k)) assert.equal(STEP_TEMPLATES[k], v, `templates.ts is stale for ${k}: rerun scripts/build-gherkin-game-templates.mjs`);
});

await scenario("The training and test sets compile with every line matched", () => {
  if (!train || !test) return "generated sets missing (run yumon-pet scripts/gherkin/game_logic.mjs)";
  let lines = 0, rules = 0;
  for (const u of [...train, ...test]) {
    const g = compileGame(u.text.toLowerCase());
    assert.deepEqual(g.unmatched, [], `${u.file}`);
    assert.deepEqual(g.notes, [], `${u.file}`);
    const scenarios = (u.text.match(/^\s*Scenario:/gm) ?? []).length;
    assert.equal(g.rules, scenarios, `${u.file}: ${g.rules} rules for ${scenarios} scenarios`);
    lines += g.lines.length; rules += g.rules;
  }
  console.log(`      ${train.length + test.length} features, ${lines} lines, ${rules} rules, 0 unmatched`);
});

// The bot: walks to the nearest thing a touch rule rewards (carry and power-ups first; a guarded
// door only once it holds the key), steps away from things a touch rule punishes, and presses every
// key a rule listens to now and then (shoot, jump, dash).
function makeBot(g) {
  const good = new Map(), bad = new Set();
  for (const r of g.ruleList) {
    const fx = r.effects.map((e) => e.key);
    if (r.trigger !== "w.touch") continue;
    const k = r.kinds[0];
    const hurts = fx.some((f) => ["t_.lose_life", "t_.lose_health", "t_.over"].includes(f));
    const helps = fx.some((f) => ["t_.score_up", "t_.win", "t_.carry", "t_.power", "t_.gain_life", "t_.gain_health", "t_.gone", "t_.bounce"].includes(f));
    const needs = r.guards.find((m) => m.key === "g.carrying")?.slots.thing;
    if (hurts && !r.guards.some((m) => m.key === "g.not_powered")) bad.add(k);
    else if (helps && !hurts) good.set(k, { rank: fx.includes("t_.carry") || fx.includes("t_.power") ? 0 : fx.includes("t_.win") ? 2 : 1, needs });
  }
  const pressKeys = [...new Set(g.ruleList.filter((r) => r.trigger === "w.press").map((r) => r.on.slots.key))];
  const KEY = { space: " ", enter: "enter", shift: "shift", "up arrow": "arrowup" };
  let t = 0;
  return (game, dt) => {
    t += dt;
    const p = game.player, held = new Set(), pressed = new Set();
    const targets = game.things.filter((e) => good.has(e.kind) && (!good.get(e.kind).needs || game.carrying(good.get(e.kind).needs)));
    targets.sort((a, b) => good.get(a.kind).rank - good.get(b.kind).rank || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    let [dx, dy] = targets[0] ? [targets[0].x - p.x, targets[0].y - p.y] : [0, 0];
    for (const e of game.things) if (bad.has(e.kind) && !game.powered) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < 2.5) { dx -= (e.x - p.x) * 3; dy -= (e.y - p.y) * 3; }
    }
    if (Math.abs(dx) > 0.2) held.add(dx > 0 ? "arrowright" : "arrowleft"), held.add(dx > 0 ? "d" : "a");
    if (Math.abs(dy) > 0.2) held.add(dy > 0 ? "arrowdown" : "arrowup"), held.add(dy > 0 ? "s" : "w");
    if (Math.floor(t / 0.35) !== Math.floor((t - dt) / 0.35)) for (const k of pressKeys) pressed.add(KEY[k] ?? k);
    return { held, pressed };
  };
}

await scenario("Compiled games play to an end", () => {
  if (!test) return "test set missing";
  const byKind = new Map();
  for (const u of test) if ((byKind.get(u.kind)?.length ?? 0) < 20) byKind.set(u.kind, [...(byKind.get(u.kind) ?? []), u]);
  assert.equal(byKind.size, 9);
  const table = [];
  for (const [kind, units] of byKind) {
    const out = { kind, won: 0, lost: 0, playing: 0, avgScore: 0 };
    for (const [i, u] of units.entries()) {
      const g = compileGame(u.text.toLowerCase());
      const setup = new Function(`return (${g.setupJs})`)();
      const game = new Game(g.spec, setup, 1000 + i);
      const bot = makeBot(g);
      const dt = 1 / 60;
      for (let f = 0; f < 90 * 60 && game.state === "playing"; f++) game.step(dt, bot(game, dt));
      assert.equal(game.error, "", `${u.file}: ${game.error}`);
      out[game.state === "won" ? "won" : game.state === "lost" ? "lost" : "playing"]++;
      out.avgScore += game.score / units.length;
    }
    out.avgScore = Math.round(out.avgScore) || 0;
    table.push(out);
    assert.ok(out.won + out.lost > 0, `no ${kind} game ended`);
  }
  console.table(table);
});

await scenario("Lines that are not game logic are reported, not guessed", () => {
  const src = [
    "feature: odd one",
    "  background:",
    "    given the arena is 10 by 10 tiles",
    '    and i am logged in as "ada"',
    "    | a | b |",
    "  scenario: no trigger",
    "    then the player wins",
    "  scenario: fine",
    "    when the player touches a coin",
    "    then the coin disappears",
    "    and the coin explodes into confetti",
  ].join("\n");
  const g = compileGame(src);
  assert.equal(g.rules, 1);
  assert.deepEqual(g.unmatched.map((u) => u.line), [4, 11]);
  assert.ok(g.notes.some((n) => n.includes("line 5") && n.includes("table")), g.notes.join("; "));
  assert.ok(g.notes.some((n) => n.includes("no trigger") && n.includes("no When")), g.notes.join("; "));
  assert.equal(g.spec.w, 10);
});

await scenario("The game's TypeScript type-checks", () => {
  if (!test) return "test set missing";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gherkin-game-"));
  const picked = new Map();
  for (const u of test) if ((picked.get(u.kind)?.length ?? 0) < 5) picked.set(u.kind, [...(picked.get(u.kind) ?? []), u]);
  const files = [];
  for (const u of [...picked.values()].flat()) {
    const f = path.join(dir, `${u.file.replace(/\W/g, "_")}.ts`);
    // Each download is a script with its own copy of the runtime: one module per file keeps them apart.
    fs.writeFileSync(f, buildGame(u.text).ts + "\nexport {};\n");
    files.push(f);
  }
  const tsc = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
  try {
    execFileSync(process.execPath, [tsc, "--strict", "--noEmit", "--target", "es2020", "--lib", "es2020,dom", "--skipLibCheck", ...files], { stdio: "pipe" });
  } catch (e) {
    throw new Error(String(e.stdout).slice(0, 3000));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log(`      ${files.length} files, tsc --strict clean`);
});

await scenario("The page's starter game compiles cleanly and plays", () => {
  const g = compileGame(STARTER_GAME.toLowerCase());
  assert.deepEqual(g.unmatched, []);
  assert.deepEqual(g.notes, []);
  assert.equal(g.rules, 8);
  assert.equal(g.spec.player.color, "yellow");
  assert.equal(g.kinds.get("lantern").color, "orange");
  const game = new Game(g.spec, new Function(`return (${g.setupJs})`)(), 3);
  const bot = makeBot(g);
  for (let f = 0; f < 90 * 60 && game.state === "playing"; f++) game.step(1 / 60, bot(game, 1 / 60));
  assert.equal(game.error, "");
  assert.ok(game.score > 0, "the bot collected nothing");
  console.log(`      bot: ${game.state}, score ${game.score}, ${game.count("lantern")} lanterns left`);
});

await scenario("The preview page cannot reach the network", () => {
  const html = buildGame("feature: tiny\n  background:\n    given there are 3 coins at random places\n  scenario: c\n    when the player touches a coin\n    then the coin disappears").html;
  assert.match(html, /content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link|<img|https?:\/\//i);
});

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} scenarios passed`);
process.exit(failed ? 1 : 0);
