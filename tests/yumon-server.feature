Feature: Yumon on the server
  The post chat and /free-ai get their replies from /api/yumon (app/api/yumon), which runs
  yumon-shinebird-maxfly int8 (10.4M params) on Hyperfield's CPU backend. The checkpoint ships
  with the function (models/yumon-shinebird-maxfly-int8, traced by next.config.ts), so a cold
  start reads it from disk. These scenarios call the route handlers directly; no server is needed.

  Scenario: Waking reports the checkpoint
    When I GET /api/yumon
    Then it answers 200 with checkpoint "shinebird-maxfly", variant "int8", backend "cpu" and a 512-token context

  Scenario: A chat turn streams the reply as NDJSON
    When I POST "Hi Yumon!" to /api/yumon/chat
    Then the response is application/x-ndjson
    And it streams growing text lines and ends with one done line
    And the done line's text matches the last streamed text and has tokens and ms/token

  Scenario: Earlier turns and settings are accepted
    When I POST "what do you like to do?" with one memory, temperature 0 and maxTokens 24
    Then the done line has memories 1 and at most 24 tokens
    And the same request again gives the same reply

  Scenario: Bad requests are refused before the model runs
    When I POST an empty message, a 2001-character message, memories that are not a list, or topK 500
    Then each answers 400 with an error

  Scenario: Requests on one instance take turns
    When I POST two messages at the same time
    Then both finish with a done line

  Scenario: The function trace includes the checkpoint
    Given next.config.ts
    Then outputFileTracingIncludes sends models/yumon-shinebird-maxfly-int8 with /api/yumon/**
    And the three checkpoint files exist
