// Drives tests/dca-course.feature against a running build with the system Chrome. Usage:
//   npx next build && npx next start -p 3123
//   BASE_URL=http://localhost:3123 node tests/dca-course.test.mjs
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3123";
const pwPath = process.env.PLAYWRIGHT_CORE;
const { chromium } = await import(pwPath ? pathToFileURL(path.join(pwPath, "index.mjs")).href : "playwright-core");

const COURSE = "/courses/deep-cross-attention";
const LESSONS = {
  "residual-bottleneck": ["One sum for everything", "Keep the depths apart", "Why does DCA compute three separate depth mixes per block instead of one?"],
  "the-k-dca-stack": ["Why bound the stack with k", "Watch the stack fill and age out", "For a looped model with k = 3 and prelude = true, how many slots does the DCA stack have?"],
  "grn-mix-and-score-norm": ["Static weights plus a token-dependent score", "Why we added score_norm", "In DcaGrn, what are the shapes of b and w?"],
  "inside-the-dca-block": ["Attention, gate, and MLP base", "Looped cores and prelude", "How many parameters does DCA add?", "A decoder has 22 block applications (steps). How many DcaGrn modules does it allocate?"],
  "rust-burn-to-hyperfield": ["DcaGrn::mix in Rust Burn and Hyperfield", "DcaStack: push and stacked", "The block and op-by-op table", "Run it in your browser"],
  "init-training-and-quantization": ["Start as the plain residual stream", "The Burn relu_backward trap", "Training cost and f32 quantization"],
};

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

const browser = await chromium.launch({ channel: "chrome", headless: true });
async function newPage({ viewport = { width: 1440, height: 1000 } } = {}) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && !r.url().includes("/_vercel/") && page.errors.push(`${r.status()} ${r.url()}`));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && page.errors.push(m.text()));
  return page;
}
const noErrors = (page) => assert.deepEqual(page.errors, [], "no page errors");

async function open(page, url) {
  await page.goto(BASE_URL + url);
  await page.locator("[data-lesson-player], [data-course-card], [data-lesson-card]").first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
}
const step = (page, id) => page.locator(`#s-${id}`);
const decode = (html) => html.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/<!-- -->/g, "");

console.log(`\nDeepCrossAttention course BDD suite against ${BASE_URL}\n`);

await scenario("The courses index lists all three courses", async () => {
  const page = await newPage();
  await open(page, "/courses");
  assert.match(await page.locator('[data-course-card="n-grammer"]').innerText(), /The N-Grammer Course/);
  assert.match(await page.locator('[data-course-card="engram"]').innerText(), /The Engram Course/);
  assert.match(await page.locator('[data-course-card="deep-cross-attention"]').innerText(), /The DeepCrossAttention Course/);
  noErrors(page);
  await page.context().close();
});

await scenario("The course page lists six lessons with Course structured data", async () => {
  const page = await newPage();
  await open(page, COURSE);
  assert.equal(await page.locator("[data-lesson-card]").count(), 6);
  const ld = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent)));
  const course = ld.flatMap((d) => d["@graph"] ?? [d]).find((n) => n["@type"] === "Course");
  assert.ok(course, "Course node");
  assert.equal(course.isAccessibleForFree, true);
  assert.equal(course.hasPart.length, 6);
  noErrors(page);
  await page.context().close();
});

await scenario("Every lesson's steps are in the server HTML", async () => {
  for (const [lesson, texts] of Object.entries(LESSONS)) {
    const html = decode(await (await fetch(`${BASE_URL}${COURSE}/${lesson}`)).text());
    for (const t of texts) assert.ok(html.includes(t), `${lesson} HTML has "${t}"`);
  }
});

await scenario("The k-DCA stack stepper tracks slots and middle sum", async () => {
  const page = await newPage();
  await open(page, `${COURSE}/the-k-dca-stack#s-stepper`);
  assert.match(await step(page, "stepper").locator("[data-dca-stack-summary]").innerText(), /slots = 5/);
  await step(page, "stepper").getByRole("button", { name: "STEP +1" }).click();
  const slotsText = await step(page, "stepper").locator("[data-dca-stack-slots]").innerText();
  assert.match(slotsText, /out₀ \+ out₁ \+ out₂⁽¹⁾/);
  noErrors(page);
  await page.context().close();
});

await scenario("The GRN mix explorer shows score_norm vs raw", async () => {
  const page = await newPage();
  await open(page, `${COURSE}/grn-mix-and-score-norm#s-score-norm`);
  const table = step(page, "score-norm").locator("[data-dca-mix-table]");
  const normInputScore = Number(await table.locator("[data-slot-score]").first().getAttribute("data-slot-score"));
  await step(page, "score-norm").getByRole("button", { name: /SCORE_NORM/ }).click();
  const rawInputScore = Number(await table.locator("[data-slot-score]").first().getAttribute("data-slot-score"));
  assert.ok(rawInputScore < normInputScore * 0.1, `raw score (${rawInputScore}) much smaller than norm score (${normInputScore})`);
  noErrors(page);
  await page.context().close();
});

await scenario("The parameter calculator computes Yumon 64M and 128M counts", async () => {
  const page = await newPage();
  await open(page, `${COURSE}/inside-the-dca-block#s-param-calc`);
  const calc = step(page, "param-calc").locator("[data-dca-param-calc]");
  assert.equal(await calc.locator("[data-calc-slots]").innerText(), "5");
  assert.equal(await calc.locator("[data-calc-grns]").innerText(), "67");
  assert.equal(await calc.locator("[data-calc-params]").innerText(), "154,368");
  await step(page, "param-calc").getByRole("button", { name: "YUMON 128M" }).click();
  assert.equal(await calc.locator("[data-calc-grns]").innerText(), "85");
  assert.equal(await calc.locator("[data-calc-params]").innerText(), "261,120");
  noErrors(page);
  await page.context().close();
});

await scenario("The live DCA widget runs Hyperfield in the page", async () => {
  const page = await newPage();
  await open(page, `${COURSE}/rust-burn-to-hyperfield#s-live-dca`);
  const live = step(page, "live-dca").locator("[data-live-dca]");
  await live.waitFor({ timeout: 15000 });
  assert.equal(await live.getAttribute("data-backend"), "cpu");
  assert.equal(await live.locator("tbody").first().locator("tr").count(), 6);
  const diffs = await live.locator("[data-diff]").evaluateAll((els) => els.map((e) => Number(e.dataset.diff)));
  assert.ok(diffs.some((d) => d > 0.001), "non-zero w diverges from plain_y");

  await open(page, `${COURSE}/init-training-and-quantization#s-plain-init`);
  const initLive = step(page, "plain-init").locator("[data-live-dca]");
  await initLive.waitFor({ timeout: 15000 });
  const initDiffs = await initLive.locator("[data-diff]").evaluateAll((els) => els.map((e) => Number(e.dataset.diff)));
  assert.ok(initDiffs.every((d) => d === 0), "w=0 matches plain_y to 0.00000");
  noErrors(page);
  await page.context().close();
});

await scenario("Answering a quiz gives feedback", async () => {
  const page = await newPage();
  await open(page, `${COURSE}/the-k-dca-stack#s-q-slots`);
  await step(page, "q-slots").locator('[role="radio"]').nth(2).click();
  const quiz = step(page, "q-slots").locator("[data-quiz]");
  assert.equal(await quiz.getAttribute("data-correct"), "true");
  assert.match(await quiz.innerText(), /CORRECT[\s\S]*2 \+ 1 \(prelude\) \+ 3 \(k\) = 6/);
  noErrors(page);
  await page.context().close();
});

await scenario("Narrow screens do not scroll sideways", async () => {
  const page = await newPage({ viewport: { width: 390, height: 844 } });
  for (const l of Object.keys(LESSONS)) {
    await open(page, `${COURSE}/${l}`);
    await page.waitForTimeout(400);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 1, `${l} overflows by ${over}px`);
  }
  noErrors(page);
  await page.context().close();
});

await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed} passed, ${failed} failed\n`);
process.exit(failed ? 1 : 0);
