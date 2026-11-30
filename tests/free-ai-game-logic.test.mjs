// Drives tests/free-ai-game-logic.feature against a running build with the system Chrome. Events are
// caught at /api/events in the browser (page.route), so no database is needed.
// Usage:
//   npx next build && npx next start -p 3123
//   BASE_URL=http://localhost:3123 PLAYWRIGHT_CORE=../hyperfield/node_modules/playwright-core \
//     SCREENSHOT_DIR=/tmp/im-shots node tests/free-ai-game-logic.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3123";
const SHOTS = process.env.SCREENSHOT_DIR;
const pwPath = process.env.PLAYWRIGHT_CORE;
const { chromium } = await import(pwPath ? pathToFileURL(path.join(pwPath, "index.mjs")).href : "playwright-core");

const results = [];
async function scenario(name, fn) {
  const start = performance.now();
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  [PASS] ${name} (${(performance.now() - start).toFixed(0)}ms)`);
  } catch (err) {
    results.push({ name, ok: false });
    console.error(`  [FAIL] ${name}\n`, err);
  }
}
async function shot(target, name) {
  if (!SHOTS) return;
  await fs.mkdir(SHOTS, { recursive: true });
  await target.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}
async function waitFor(fn, what, ms = 20_000) {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await new Promise((r) => setTimeout(r, 200));
  }
}

// WebGPU in headless Chrome needs these; without an adapter Yumon runs on the CPU.
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--enable-unsafe-webgpu", "--enable-gpu"] });
const context = await browser.newContext({ viewport: { width: 1600, height: 1100 }, reducedMotion: "reduce" });
await context.addInitScript(() => {
  try {
    localStorage.setItem("im_analytics_test", "1");
  } catch {
    // about:blank has no storage
  }
});
const events = [];
const requests = [];
await context.route("**/api/events", async (route) => {
  events.push(...(JSON.parse(route.request().postData() ?? "{}").e ?? []));
  await route.fulfill({ status: 204 });
});
context.on("request", (r) => requests.push(r.url()));
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));

const compiler = page.getByTestId("game-compiler");
const report = page.getByTestId("game-compile-report");
const gameFrame = async () => {
  const handle = await page.getByTestId("game-preview").elementHandle();
  return waitFor(async () => {
    const f = await handle.contentFrame();
    return f && (await f.evaluate(() => Boolean(window.__game)).catch(() => false)) ? f : null;
  }, "the game in the preview");
};
const flushEvents = () =>
  page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    delete document.visibilityState;
  });

await scenario("The starter game compiles and plays on load", async () => {
  await page.goto(`${BASE_URL}/free-ai/game-logic`, { waitUntil: "networkidle" });
  await waitFor(async () => (await report.textContent())?.includes("rules"), "the compile report");
  const text = await report.textContent();
  const [, lines, matched] = /(\d+) lines · (\d+) matched/.exec(text);
  assert.equal(lines, matched, text);
  assert.match(text, /8 rules/);
  const frame = await gameFrame();
  assert.equal(await frame.evaluate(() => window.__game.spec.title), "lantern rush");
  const drawn = await frame.evaluate(() => {
    const c = document.getElementById("game");
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let lit = 0;
    for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] > 60) lit++;
    return { w: c.width, h: c.height, lit };
  });
  assert.ok(drawn.w > 300 && drawn.h > 200 && drawn.lit > 50, JSON.stringify(drawn));
  // The preview mounts once per compile; let it settle, then give it the keyboard.
  await page.waitForTimeout(1000);
  await frame.locator("#game").click();
  await page.waitForTimeout(200);
  // The beetles chase and can send the player back to the start mid-check: stop them first.
  const x0 = await frame.evaluate(() => {
    for (const e of window.__game.things) e.speed = 0;
    return window.__game.player.x;
  });
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(500);
  await page.keyboard.up("ArrowRight");
  const x1 = await frame.evaluate(() => window.__game.player.x);
  assert.ok(x1 > x0 + 1, `player x ${x0} -> ${x1}`);
  await shot(compiler, "game-logic-starter");
  assert.deepEqual(errors, []);
});

await scenario("Editing the Gherkin and compiling again changes the game", async () => {
  const src = page.getByTestId("game-compile-src");
  await src.fill((await src.inputValue()) + "\n  Scenario: Instant win\n    When the game starts\n    Then the player wins\n");
  await page.getByTestId("game-compile").click();
  await waitFor(async () => (await report.textContent())?.includes("9 rules"), "9 rules");
  const frame = await gameFrame();
  await waitFor(() => frame.evaluate(() => window.__game.state === "won"), "a won game");
  await shot(compiler, "game-logic-won");
  await flushEvents();
  await waitFor(() => events.some((e) => e.n === "game_logic_compile" && e.props?.edited === true), "game_logic_compile edited");
  const ev = events.filter((e) => e.n === "game_logic_compile").at(-1);
  assert.equal(ev.props.rules, 9);
  assert.ok(!JSON.stringify(ev).includes("lantern"), "event carries text");
});

await scenario("The code and rules tabs show the compiled TypeScript", async () => {
  await page.getByTestId("game-tab-code").click();
  const ts = await page.getByTestId("game-ts").textContent();
  assert.match(ts, /function setup\(game: Game\)/);
  assert.equal((ts.match(/\/\/ Scenario: /g) ?? []).length, 9);
  assert.match(ts, /game\.onTouch\("lantern", \(it\) => \{\n\s+game\.remove\(it\);\n\s+game\.addScore\(10\);/);
  assert.match(ts, /if \(!\(game\.powered\)\) return;/);
  await page.getByTestId("game-tab-rules").click();
  const rules = await page.getByTestId("game-rules").textContent();
  // The compiler reads lowercase, so titles come back lowercase.
  assert.match(rules, /collect a lantern · on touch → gone, score_up, sound/);
  assert.match(rules, /get caught by a beetle · on touch if not_powered → lose_life, to_start, shake/);
  await shot(compiler, "game-logic-rules");
  await page.getByTestId("game-tab-preview").click();
});

await scenario("The preview cannot reach the network", async () => {
  const origin = new URL(BASE_URL).origin;
  const off = requests.filter((u) => !u.startsWith(origin) && !u.startsWith("data:") && !u.startsWith("blob:") && !u.startsWith("about:"));
  assert.deepEqual(off, [], "requests off the site");
  const sandbox = await page.getByTestId("game-preview").getAttribute("sandbox");
  assert.equal(sandbox, "allow-scripts");
});

await scenario("Yumon writes a game from an opening and it compiles", async () => {
  const examples = page.getByTestId("gherkin-examples").getByRole("button");
  assert.deepEqual(await examples.allTextContents(), ["Collector", "Catcher", "Shooter", "Platformer", "Breakout", "Keys and doors", "Survival", "Finish a rule"]);
  await examples.filter({ hasText: "Collector" }).click();
  // Greedy, so the run is repeatable.
  await page.getByRole("complementary", { name: "Model" }).getByRole("slider", { name: "Temperature" }).evaluate((el) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "0");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.getByRole("button", { name: /WAKE YUMON AND CONTINUE/ }).click();
  const meta = page.getByTestId("gherkin-meta");
  const done = await waitFor(async () => {
    const t = (await meta.textContent().catch(() => "")) ?? "";
    return /ended the feature|context|token limit/.test(t) ? t : null;
  }, "Yumon's feature", 180_000);
  assert.ok(requests.some((u) => u.includes("/yumon/gherkin-game-maxfly-int4/model-int4.safetensors")), "did not load the game model");
  assert.ok(!requests.some((u) => u.includes("gherkin-proc-512-maxfly")), "loaded the app Gherkin model");
  await shot(page.getByRole("region", { name: "Gherkin writer" }), "game-logic-yumon");
  await page.getByTestId("gherkin-compile").click();
  await waitFor(async () => !(await page.getByTestId("game-compile-src").inputValue()).includes("before the beetles catch you"), "Yumon's feature in the compiler");
  await waitFor(async () => (await report.textContent())?.includes("rule"), "the compile report");
  const text = await report.textContent();
  const [, lines, matched] = /(\d+) lines · (\d+) matched/.exec(text);
  console.log(`      ${done.trim()}`);
  console.log(`      compiled: ${text}`);
  assert.ok(Number(matched) / Number(lines) >= 0.9, text);
  await gameFrame();
  await shot(compiler, "game-logic-yumon-game");
  assert.deepEqual(errors, []);
});

await scenario("/free-ai links to the page", async () => {
  await page.goto(`${BASE_URL}/free-ai`, { waitUntil: "domcontentloaded" });
  assert.equal(await page.getByTestId("game-logic-link").getAttribute("href"), "/free-ai/game-logic");
  const sitemap = await (await fetch(`${BASE_URL}/sitemap.xml`)).text();
  assert.match(sitemap, /\/free-ai\/game-logic</);
  const html = await (await fetch(`${BASE_URL}/free-ai/game-logic`)).text();
  assert.doesNotMatch(html, /name="robots" content="noindex/);
});

await scenario("/free-ai/gherkin still works after the writer refactor", async () => {
  const p = await context.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(`${BASE_URL}/free-ai/gherkin`, { waitUntil: "networkidle" });
  const labels = await p.getByTestId("gherkin-examples").getByRole("button").allTextContents();
  assert.equal(labels[0], "Recipe form");
  assert.equal(labels.length, 9);
  const panelText = await p.getByRole("complementary", { name: "Model" }).textContent();
  assert.match(panelText, /gherkin-proc-512-maxfly · int4/);
  assert.match(panelText, /shinebird maxfly \(512 tokens\)/);
  assert.match(panelText, /WAKE YUMON · 7 MB/);
  assert.deepEqual(errs, []);
  await p.close();
});

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} scenarios passed`);
process.exit(failed ? 1 : 0);
