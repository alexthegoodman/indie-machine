Feature: /free-ai/game-logic
  Game-logic Gherkin compiled to a playable game in the browser, next to a writer for the game-logic
  Yumon. The model is not trained yet, so the page must work without it: the compiler starts on a
  complete example game. Run against a build:
    npx next build && npx next start -p 3123
    BASE_URL=http://localhost:3123 PLAYWRIGHT_CORE=../hyperfield/node_modules/playwright-core node tests/free-ai-game-logic.test.mjs

  Scenario: The starter game compiles and plays on load
    When I open /free-ai/game-logic
    Then the compiler shows "Lantern Rush" with every line matched and 8 rules
    And the preview's canvas is drawn
    And holding the right arrow key in the preview moves the player right
    And no page errors are logged

  Scenario: Editing the Gherkin and compiling again changes the game
    When I add a rule that wins the game when it starts and compile
    Then the preview shows a won game
    And a game_logic_compile event is sent with edited true and no text

  Scenario: The code and rules tabs show the compiled TypeScript
    When I open the GAME.TS tab
    Then it holds "function setup(game: Game)" and one handler per Scenario
    And the RULES tab lists each Scenario with its trigger and effects

  Scenario: The preview cannot reach the network
    When the starter game runs
    Then the page made no request that the game itself caused

  Scenario: The writer offers game openings and reports a missing model
    Then the writer's examples are the 8 held-out game openings
    And waking Yumon shows the load error instead of falling back to another model

  Scenario: /free-ai/gherkin still works after the writer refactor
    When I open /free-ai/gherkin
    Then its writer, examples and checkpoint row are as before
