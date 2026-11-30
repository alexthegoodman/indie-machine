Feature: /free-ai/game-logic
  Game-logic Gherkin compiled to a playable game in the browser, next to a writer for the game-logic
  Yumon (int4 on Vercel Blob). The compiler starts on a complete example game, so it also works
  before the model loads. Run against a build:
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

  Scenario: Yumon writes a game from an opening and it compiles
    Given the writer's examples are the 8 held-out game openings
    When I pick "Collector", set temperature 0 and wake Yumon
    Then it loads the game-logic model (Blob yumon/gherkin-game-maxfly-int4/), not the app Gherkin one
    And Compile to a game sends its feature to the compiler
    And at least 90% of its lines match a template and the game runs

  Scenario: /free-ai links to the page
    Then /free-ai has a link to /free-ai/game-logic
    And the sitemap lists it and the page is not noindex

  Scenario: /free-ai/gherkin still works after the writer refactor
    When I open /free-ai/gherkin
    Then its writer, examples and checkpoint row are as before
