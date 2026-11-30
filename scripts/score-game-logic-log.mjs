// Scores a game-logic fine-tune by whether what it writes compiles. Reads train_code's inference log
// (eval_stage "gherkin-game": every 500 batches the run continues the 8 held-out openings in
// lib/gherkin-game/templates.ts EVAL_PROMPTS) and compiles opening + continuation with
// lib/gherkin-game for every round. Prints, per round: lines written, the share that matched a
// template, rules (Scenarios with a trigger) and how many of the 8 features compiled with no
// unmatched line. Several logs (e.g. the specialist and the mixed control) print one after another.
//
//   node scripts/score-game-logic-log.mjs <run dir or *_inference_log.txt> [...] [--json out.json]
//
// Greedy or sampled is whatever train_code used; the numbers are for comparing runs and rounds,
// not an absolute quality score.
import fs from "node:fs";
import path from "node:path";
import { compileGame } from "../lib/gherkin-game/compile.ts";

const args = process.argv.slice(2);
const jsonAt = args.indexOf("--json");
const jsonOut = jsonAt >= 0 ? args.splice(jsonAt, 2)[1] : null;
if (!args.length) {
  console.error("usage: node scripts/score-game-logic-log.mjs <run dir or *_inference_log.txt> [...] [--json out.json]");
  process.exit(2);
}

function findLog(p) {
  if (fs.statSync(p).isFile()) return p;
  // A checkpoint root holds one run folder; a run folder holds the log.
  const walk = (dir, depth) => {
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      if (f.endsWith("_inference_log.txt")) return full;
      if (depth > 0 && fs.statSync(full).isDirectory()) {
        const got = walk(full, depth - 1);
        if (got) return got;
      }
    }
    return null;
  };
  const got = walk(p, 1);
  if (!got) throw new Error(`no *_inference_log.txt under ${p}`);
  return got;
}

/** Rounds of { header, entries: [{ prompt, reply }] }. */
function parseLog(text) {
  const rounds = [];
  let cur = null, entry = null, field = null;
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const head = /^=== (.*) ===$/.exec(line);
    if (head) { cur = { header: head[1], entries: [] }; rounds.push(cur); entry = field = null; continue; }
    if (!cur) continue;
    const p = /^\[(\d+)\] PROMPT: ?(.*)$/.exec(line);
    if (p) { entry = { prompt: p[2], reply: "" }; cur.entries.push(entry); field = "prompt"; continue; }
    const r = /^\[(\d+)\] REPLY: ?(.*)$/.exec(line);
    if (r && entry) { entry.reply = r[2]; field = "reply"; continue; }
    if (entry && field) entry[field] += "\n" + line;
  }
  return rounds;
}

function scoreRound(round) {
  let lines = 0, matched = 0, rules = 0, clean = 0;
  for (const e of round.entries) {
    // Raw continuation: the reply follows the prompt's last character.
    const g = compileGame((e.prompt + " " + e.reply.replace(/^ /, "")).toLowerCase());
    lines += g.lines.length;
    matched += g.lines.length - g.unmatched.length;
    rules += g.rules;
    if (!g.unmatched.length && g.rules > 0) clean++;
  }
  const at = /batch (\d+)\/(\d+)/.exec(round.header);
  const ep = /epoch (\d+)\/(\d+)/.exec(round.header);
  return { round: `${ep ? `e${ep[1]} ` : ""}${at ? `b${at[1]}` : round.header.slice(0, 30)}`, features: round.entries.length, lines, matched_pct: lines ? Math.round((1000 * matched) / lines) / 10 : 0, rules, compiled_clean: clean };
}

const report = {};
for (const a of args) {
  const log = findLog(a);
  const rounds = parseLog(fs.readFileSync(log, "utf8")).filter((r) => r.entries.length);
  const rows = rounds.map(scoreRound);
  report[a] = rows;
  console.log(`\n${a}\n  ${path.basename(log)}`);
  console.table(rows);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2) + "\n");
