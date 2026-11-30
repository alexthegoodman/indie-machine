// /free-ai/game-logic: Yumon fine-tuned on game-logic Gherkin only (yumon-pet
// configs/yumon-gherkin-game-maxfly.json, from scripts/gherkin/game_logic.mjs), int4. Its features
// compile to a playable game with lib/gherkin-game.
//
// The checkpoint is not trained yet. Until its int4 export is uploaded to this Blob folder, Wake up
// fails with the fetch error (no fallback to another model); the compiler works without it.
import { createGherkinModel } from "./gherkin";

/** One immutable folder per checkpoint, like the chat and /free-ai/gherkin. */
const DEFAULT_MODEL_URL = "https://pbd11pvl9gfr63ve.public.blob.vercel-storage.com/yumon/gherkin-game-maxfly-int4/";

export const gameLogicModel = createGherkinModel({
  url: process.env.NEXT_PUBLIC_YUMON_GAME_URL || DEFAULT_MODEL_URL,
  // Same architecture as gherkin-proc-512-maxfly, so the same int4 size.
  weightsMB: 7.0,
  checkpoint: "gherkin-game-maxfly · int4",
  events: "game_logic",
});
