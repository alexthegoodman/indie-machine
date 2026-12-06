Feature: The DeepCrossAttention Course
  /courses/deep-cross-attention is six lessons on k-DCA with interactive
  visualizations, quizzes, and a live multi-block DCA pass running in Hyperfield.

  Background:
    Given the production build is running at BASE_URL

  Scenario: The courses index lists all three courses
    When I open /courses
    Then I see cards for "The N-Grammer Course", "The Engram Course", and "The DeepCrossAttention Course"

  Scenario: The course page lists six lessons with Course structured data
    When I open /courses/deep-cross-attention
    Then I see 6 lesson cards
    And the page has Course JSON-LD that is free and has 6 parts

  Scenario: Every lesson's steps are in the server HTML
    When I fetch each lesson's HTML without JavaScript
    Then it contains every step title and quiz question of that lesson

  Scenario: The k-DCA stack stepper tracks slots and middle sum
    When I open the stack lesson at the stepper
    Then it shows 5 slots (2 + 1 + 2)
    When I step forward to 5 blocks
    Then middle holds out₀ + out₁ + out₂⁽¹⁾

  Scenario: The GRN mix explorer shows score_norm vs raw
    When I open the GRN lesson at the score_norm step
    Then toggling score_norm off drops input's score sharply compared to middle

  Scenario: The parameter calculator computes Yumon 64M and 128M counts
    When I open the block lesson at the parameter calculator
    Then Yumon 64M shows 5 slots, 67 GRN mixes, and 154,368 params
    When I switch to Yumon 128M
    Then it shows 5 slots, 85 GRN mixes, and 261,120 params

  Scenario: The live DCA widget runs Hyperfield in the page
    When I open the coding lesson at the live step
    Then the live table runs on the cpu backend with 6 token rows
    And at w = 0 in the init lesson every |y - plain_y| is 0.00000

  Scenario: Answering a quiz gives feedback
    When I open the stack lesson at the slots quiz
    And I choose 6
    Then the quiz shows "CORRECT" and the explanation

  Scenario: Narrow screens do not scroll sideways
    When I open each lesson at 390px wide
    Then the page doesn't scroll sideways
