// /free-ai/game-logic's examples: a complete game the compiler starts on, and openings for Yumon
// (yumon-pet's held-out eval prompts, nouns and names the training set never uses).
import { EVAL_PROMPTS } from "./templates.ts";

export const STARTER_GAME = `Feature: Lantern Rush
  Collect every lantern before the beetles catch you

  Background:
    Given the arena is 24 by 16 tiles
    And the game is seen from above
    And a wall runs around the edge of the arena
    And the background is black
    And the player is a yellow circle
    And the player starts at the center
    And the player moves at 7 tiles per second
    And the player moves with the arrow keys
    And the player has 3 lives
    And there are 15 lanterns at random places
    And each lantern is an orange star
    And there are 3 beetles at random places
    And each beetle is a green triangle
    And the beetles chase the player at 3 tiles per second
    And there are 2 potions at random places
    And each potion is a cyan diamond
    And a timer counts down from 60 seconds

  Scenario: Collect a lantern
    When the player touches a lantern
    Then the lantern disappears
    And the score goes up by 10
    And the "chime" sound plays

  Scenario: Drink a potion
    When the player touches a potion
    Then the potion disappears
    And the player is powered up for 6 seconds

  Scenario: Squash a beetle while powered up
    Given the player is powered up
    When the player touches a beetle
    Then the beetle moves to a random place
    And the score goes up by 50

  Scenario: Get caught by a beetle
    Given the player is not powered up
    When the player touches a beetle
    Then the player loses a life
    And the player goes back to the start
    And the screen shakes

  Scenario: Collect every lantern
    When there are no lanterns left
    Then the player wins

  Scenario: The beetles get faster
    When 15 seconds pass
    Then the beetles get faster

  Scenario: Time runs out
    When the timer runs out
    Then the game is over

  Scenario: Run out of lives
    When the player has no lives left
    Then the game is over
`;

const LABELS = ["Collector", "Catcher", "Shooter", "Platformer", "Breakout", "Keys and doors", "Survival", "Finish a rule"];
export const GAME_OPENINGS = EVAL_PROMPTS.map((text, i) => ({ label: LABELS[i] ?? `Opening ${i + 1}`, text }));
