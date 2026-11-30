Feature: Game-logic Gherkin compiler (lib/gherkin-game)
  /free-ai/game-logic turns game-logic Gherkin into a playable game. The Background is the world and
  each Scenario is a rule. Yumon's game fine-tune learns from yumon-pet scripts/gherkin/game_logic.mjs,
  whose step templates are copied into lib/gherkin-game/templates.ts by
  scripts/build-gherkin-game-templates.mjs, so every line it can learn has a meaning here.
  Run under Node: node tests/gherkin-game.test.mjs

  Scenario: Every step template is understood in its own section
    Given the step templates of the game-logic generator
    When I fill each template's slots and match it as a Background, guard, trigger or effect line
    Then it matches its own template with the slot values I filled in
    And a one-rule game using it compiles with no unmatched lines

  Scenario: The compiler's plural rules agree with the generator
    When I singularize plurals with the copy in templates.ts and with game_logic.mjs
    Then both give the same noun for every one

  Scenario: The training and test sets compile with every line matched
    Given yumon-pet training-cache/gherkin-game/units.jsonl (10,000 features) and gherkin-game-test (400)
    When I compile each feature
    Then no line is unmatched and every Scenario becomes a rule

  Scenario: Compiled games play to an end
    Given 20 compiled test-set games of each of the 9 kinds
    When a simple bot plays each for 90 seconds of game time
    Then no rule throws
    And games of every kind end in a win or a loss at least once
    And the outcomes per kind are printed

  Scenario: Lines that are not game logic are reported, not guessed
    When I compile a feature with a UI test step, a table and a rule with no When
    Then each is listed with its line number and nothing else is lost

  Scenario: The game's TypeScript type-checks
    Given 45 compiled games from the test set, 5 of each kind
    When I run tsc --strict on their .ts downloads
    Then there are no errors

  Scenario: The page's starter game compiles cleanly and plays
    When I compile /free-ai/game-logic's starter game (lib/gherkin-game/examples.ts)
    Then every line matches, every Scenario is a rule and "an orange star" keeps its color
    And the bot scores in it without a rule error

  Scenario: The preview page cannot reach the network
    When I build the preview HTML of a game
    Then its CSP is default-src 'none' with inline script and style only
    And it loads no external script, style or image
