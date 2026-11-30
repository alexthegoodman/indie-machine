"use client";

import { useState } from "react";
import { GAME_OPENINGS, STARTER_GAME } from "@/lib/gherkin-game/examples";
import { gameLogicModel } from "@/lib/yumon/game-logic";
import { GameCompiler } from "./GameCompiler";
import { GherkinWriter } from "./GherkinWriter";

/**
 * /free-ai/game-logic: the game-logic Yumon writes a feature (GherkinWriter with its own model and
 * openings), and the compiler below turns it into a game. The compiler starts on a complete example,
 * so it works before (and without) the model.
 */
export function GameLogicWorkbench() {
  const [req, setReq] = useState({ source: STARTER_GAME, stamp: 0 });
  return (
    <div className="flex flex-col gap-6">
      <GherkinWriter
        model={gameLogicModel}
        examples={GAME_OPENINGS}
        base="gherkin-proc-512-maxfly (512 tokens)"
        compileLabel="COMPILE TO A GAME"
        onCompile={(source) => setReq({ source, stamp: Date.now() })}
      />
      <GameCompiler source={req.source} stamp={req.stamp} />
    </div>
  );
}
