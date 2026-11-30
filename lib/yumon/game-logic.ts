// /free-ai/game-logic: Yumon fine-tuned on game-logic Gherkin only (yumon-pet
// configs/yumon-gherkin-game-maxfly.json, from scripts/gherkin/game_logic.mjs), int4. Its features
// compile to a playable game with lib/gherkin-game.
//
// Trained 500 steps; exported to hyperfield/public/models/yumon-gherkin-game-maxfly and quantized.
// Burn f32 on the run's 300 held-out features: loss 0.3135, top-1 90.1%. The compiler works without it.
import { createGherkinModel } from "./gherkin";

/** One immutable folder per checkpoint, like the chat and /free-ai/gherkin. */
const DEFAULT_MODEL_URL = "https://pbd11pvl9gfr63ve.public.blob.vercel-storage.com/yumon/gherkin-game-maxfly-int4/";

export const gameLogicModel = createGherkinModel({
  url: process.env.NEXT_PUBLIC_YUMON_GAME_URL || DEFAULT_MODEL_URL,
  weightsMB: 7.0,
  checkpoint: "gherkin-game-maxfly · int4",
  events: "game_logic",
});
