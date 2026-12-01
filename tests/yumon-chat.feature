Feature: Chat with Yumon on post pages
  Post pages put a chat with Yumon (the Hyperfield port of the yumon-pet decoder,
  shinebird-maxfly int8, running on the server at /api/yumon) between the site navigation and the article: 30% chat,
  70% article on wide screens, a collapsed bar above the article on narrow ones. Chapters
  and Up next sit in the article column; there is no right-hand sidebar. Usage goes to
  /api/events as yumon_* events with counts and timings, never message text.

  Background:
    Given the production build is running at BASE_URL

  Scenario: Wide screens show the chat left of the article and no right sidebar
    When I open a post at 1440x900
    Then the chat column sits left of the article at about 30% of their width
    And nothing is rendered to the right of the article
    And the chapters and the up next list are inside the article column
    And no model file has been requested
    And Yumon is awake without a click

  Scenario: Chatting with the server Yumon records usage without message text
    When I open a post at 1440x900
    Then Yumon is awake
    When I pick the "Hi Yumon!" suggestion
    Then Yumon replies
    When I type "what is your favorite food?" and press SEND
    Then Yumon replies again
    And the events include a successful yumon_load with backend "server" and two yumon_message events
    And the page sent two /api/yumon/chat requests and requested no model file
    And no event carries the text I typed

  Scenario: The model and conversation survive moving to the next post
    Given Yumon is awake and has replied once on a post
    When I open the first Up next post
    Then the chat still shows the earlier conversation
    And Yumon is still awake without a second yumon_load

  Scenario: Pointing at the chat warms the server once
    When I open a post at 1440x900
    Then no /api/yumon warm-up has been sent
    When I point at the chat twice
    Then exactly one /api/yumon warm-up is sent and yumon_load says backend "server"

  Scenario: Narrow screens collapse the chat above the article
    When I open a post at 390x844
    Then the chat is a single bar above the article
    When I press OPEN
    Then the chat input is visible and a yumon_open event is sent
