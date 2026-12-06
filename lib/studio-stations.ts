import { STATION, STATIONS, type Station, type StationId } from "@/components/studio/stations";

export const GETFREEAI_URL = "https://getfreeai.online";

export interface StationMeta {
  id: StationId;
  slug: string;
  headline: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  modelNote: string;
  whyUse: string[];
  limitations: string;
  sampleOutput: string;
  internalLink?: { href: string; label: string };
}

export const STATION_META: Record<StationId, StationMeta> = {
  idea: {
    id: "idea",
    slug: "idea-spec-generator",
    headline: "Free Product Spec Generator",
    seoTitle: "Free Product Spec Generator (Idea Station) | Yumon Studio",
    seoDescription:
      "Turn a one-line pitch into a structured one-page product spec: target user, core loop, v1 scope, and revenue model. Free on getfreeai.online, no login.",
    category: "Product & Planning",
    modelNote: "10.4M-parameter Yumon fine-tune · 512-token context · grammar-constrained Gherkin output",
    whyUse: [
      "Turns a single sentence into a concrete target user, core loop, v1 cut, and revenue model.",
      "Grammar-constrained decoding keeps every section in a predictable Feature/Scenario structure.",
      "Runs free in the browser via getfreeai.online with no account or API key.",
    ],
    limitations:
      "Best for scoping small software products and weekend builds. It generates a first-pass v1 frame, not market research or competitive analysis.",
    sampleOutput: `Feature: Dog owner walker match
  An app that connects busy dog owners with trusted local walkers

  Scenario: Target user and core loop
    Given a busy dog owner who needs a midday walk
    When they post a recurring time window
    Then nearby verified walkers accept and log GPS walk notes

  Scenario: V1 scope and revenue
    Given the launch build supports booking, check-in photos, and Stripe payouts
    Then the platform takes a 15% booking fee`,
  },
  ui_logic: {
    id: "ui_logic",
    slug: "ui-wireframe-generator",
    headline: "Free UI Logic & Wireframe Generator",
    seoTitle: "Free UI Logic & Wireframe Storyboard Generator | Yumon Studio",
    seoDescription:
      "Describe the things in your app and who uses it to generate screen-by-screen Gherkin scenarios rendered as a wireframe storyboard. Free on getfreeai.online.",
    category: "UI & API",
    modelNote: "10.4M-parameter Yumon fine-tune · 365 UI step templates · grammar-constrained",
    whyUse: [
      "Generates screen behaviour as Given/When/Then scenarios instead of bloated frontend boilerplate.",
      "Renders each scenario as a wireframe frame so you can review flows before writing components.",
      "Useful for CRUD editors, dashboards, settings screens, and form validation flows.",
    ],
    limitations:
      "Covers standard web-app interactions (lists, forms, filters, dialogs). It does not output CSS or production React code.",
    sampleOutput: `  Scenario: Filter recipes by tag
    Given I am on the recipes list page
    When I select the "quick" filter chip
    Then only recipes tagged "quick" are shown
    And the result count updates`,
    internalLink: { href: "/free-ai/gherkin", label: "Try Yumon Gherkin-to-TypeScript in your browser" },
  },
  crud_api: {
    id: "crud_api",
    slug: "crud-api-generator",
    headline: "Free CRUD API Spec Generator",
    seoTitle: "Free REST & CRUD API Spec Generator | Yumon Studio",
    seoDescription:
      "Generate REST endpoints, pagination rules, validation errors, and HTTP status tables from a single resource name. Free on getfreeai.online, no signup.",
    category: "UI & API",
    modelNote: "10.4M-parameter Yumon fine-tune · 56 REST/CRUD templates · grammar-constrained",
    whyUse: [
      "Maps a plural resource name to list, create, read, update, and delete scenarios.",
      "Renders an endpoint table with every HTTP status code and error case the spec promises.",
      "Handy for aligning backend and frontend contracts before writing handlers.",
    ],
    limitations:
      "Focused on standard JSON-over-HTTP CRUD resources. Custom RPC, GraphQL, or auth-provider flows are outside its grammar.",
    sampleOutput: `  Scenario: Create a recipe with missing fields
    Given the API is running
    When the client sends POST /recipes without a title
    Then the response status is 400
    And the body lists the missing "title" field`,
    internalLink: { href: "/free-ai/gherkin", label: "Compile Gherkin specs to TypeScript" },
  },
  game_logic: {
    id: "game_logic",
    slug: "game-rules-generator",
    headline: "Free 2D Game Rules Generator",
    seoTitle: "Free 2D Game Logic & Rules Generator | Yumon Studio",
    seoDescription:
      "Define a small 2D game from a title and one-line goal. Yumon writes the rules in Gherkin and compiles them into a playable browser game on getfreeai.online.",
    category: "Games & Motion",
    modelNote: "10.4M-parameter Yumon fine-tune · 86 game-logic step templates · playable compiler",
    whyUse: [
      "Compiles generated Background and Scenario rules directly into a playable 2D canvas game.",
      "Supports top-down and side-view movement, gravity, jumping, solids, timers, and score rules.",
      "Lets you reroll individual rules without losing the rest of the game.",
    ],
    limitations:
      "Built for small arcade loops (catchers, dodgers, simple platformers). Complex physics, inventory systems, or shaders are not modeled.",
    sampleOutput: `  Background:
    Given a 2D arena with gravity
    And a player controlled with arrow keys

  Scenario: Catch a comet
    When a comet touches the player
    Then add 1 to the score
    And remove the comet`,
    internalLink: { href: "/free-ai/game-logic", label: "Play & edit Game Logic directly on Indie Machine" },
  },
  motion_video: {
    id: "motion_video",
    slug: "motion-storyboard-generator",
    headline: "Free Motion Storyboard Generator",
    seoTitle: "Free Motion Video Storyboard Generator | Yumon Studio",
    seoDescription:
      "Turn a subject, format (promo, explainer, social reel, title sequence), and duration into a scrubbable motion preview. Free on getfreeai.online.",
    category: "Games & Motion",
    modelNote: "10.4M-parameter Yumon fine-tune · 16:9 and 9:16 30fps storyboards · grammar-constrained",
    whyUse: [
      "Outputs beat-by-beat scenes timed to 8s, 12s, 15s, 20s, or 30s at 30 fps.",
      "Renders a playable, scrubbable motion preview right in the browser.",
      "Great for blocking out pacing and copy before opening an editor or HyperFrames.",
    ],
    limitations:
      "Produces typographic/shape motion previews rather than rendered MP4 video or photorealistic footage.",
    sampleOutput: `  Scenario: Opening hook (0s to 4s)
    Given a dark canvas with a centered headline
    When the title slides up with ease-out
    Then hold "Fresh bread at 7am" for 2 seconds`,
  },
  asset_3d: {
    id: "asset_3d",
    slug: "3d-asset-generator",
    headline: "Free 3D Asset Generator from Text",
    seoTitle: "Free Text-to-3D Asset Generator (Three.js) | Yumon Studio",
    seoDescription:
      "Generate 3D props, furniture, vehicles, characters, and buildings composed from primitives and rendered step by step in Three.js. Free on getfreeai.online.",
    category: "3D & Media",
    modelNote: "63.7M-parameter Yumon (DCA + Engram SOM) · 512-token context · constrained part naming",
    whyUse: [
      "Covers 12 asset categories: furniture, prop, vehicle, instrument, character, enemy, creature, weapon, item, building, nature, and machine.",
      "Composes clean primitive geometry step by step in Three.js with no credits, queue, or account.",
      "Enforces unique part names via constrained decoding so components stay addressable.",
    ],
    limitations:
      "Builds stylized primitive-based 3D models rather than high-poly sculpted meshes or PBR-textured characters.",
    sampleOutput: `  Scenario: Teapot body
    Given a lathe body in ceramic glaze
    And a curved spout mounted on the front
    And a loop handle mounted on the back`,
  },
  short_article: {
    id: "short_article",
    slug: "article-outline-generator",
    headline: "Free Article Blueprint Generator",
    seoTitle: "Free Article Outline & Word Budget Generator | Yumon Studio",
    seoDescription:
      "Plan explainers, how-tos, opinion pieces, and breakdowns section by section with a word budget per heading. Free on getfreeai.online.",
    category: "ML & Writing",
    modelNote: "10.4M-parameter Yumon fine-tune · 4 article modes (explainer, howto, opinion, breakdown)",
    whyUse: [
      "Breaks a topic into ordered sections with an explicit word budget for each.",
      "Supports four distinct editorial angles: explainer, how-to, opinion, and breakdown.",
      "Keeps drafts tight before you start writing prose.",
    ],
    limitations:
      "Generates structural outlines and word budgets, not full researched drafts or citations.",
    sampleOutput: `  Scenario: Section 1 — Why tiny models fit edge apps (180 words)
    Given the reader knows basic transformers
    Then contrast 12 MB int8 weights with 70B API calls`,
  },
  ml_arch: {
    id: "ml_arch",
    slug: "ml-architecture-generator",
    headline: "Free Neural Network Architecture Sketcher",
    seoTitle: "Free Neural Network Architecture Generator | Yumon Studio",
    seoDescription:
      "Pick a model family (MLP, CNN, Transformer, MoE, VAE, Diffusion UNet, GNN) and a task to sketch a layer stack with tensor shapes and a training plan.",
    category: "ML & Writing",
    modelNote: "10.4M-parameter Yumon fine-tune · 8 architecture families · layer stack renderer",
    whyUse: [
      "Covers 8 families: mlp, cnn, transformer dec, transformer enc, moe loop, vae, diffusion unet, and gnn.",
      "Outputs an ordered layer stack with tensor shapes, activation choices, and a training plan.",
      "Useful for whiteboarding model ideas or teaching architecture tradeoffs.",
    ],
    limitations:
      "Produces conceptual layer stacks and training plans, not verified PyTorch/Burn code or tuned hyperparameters.",
    sampleOutput: `  Scenario: Backbone blocks
    Given input images of shape [3, 64, 64]
    When passed through 3 conv-relu-pool stages
    Then flatten to [256] before the 5-class head`,
    internalLink: { href: "/courses/engram", label: "Explore the free Engram architecture course" },
  },
  router: {
    id: "router",
    slug: "ai-request-router",
    headline: "Free AI Request Router",
    seoTitle: "Free Intent & Station Router Model | Yumon Studio",
    seoDescription:
      "Send a plain-English request and Yumon classifies which of the 12 specialist stations should handle it, extracts the topic, and gives a second opinion.",
    category: "Text & Routing",
    modelNote: "10.4M-parameter Yumon fine-tune · I/O mode · fast intent classification",
    whyUse: [
      "Maps messy natural-language requests to the right specialist station and topic.",
      "Returns a primary pick plus a second opinion so ambiguous prompts stay recoverable.",
      "Tiny enough to run as a cheap pre-router in front of heavier tools via the Studio API.",
    ],
    limitations:
      "Routes only across the 12 Studio station domains.",
    sampleOutput: `station: motion_video
topic: bakery launch
second_opinion: idea`,
  },
  summarizer: {
    id: "summarizer",
    slug: "text-summarizer",
    headline: "Free Grounded Text Summarizer",
    seoTitle: "Free 1-Sentence & 3-Bullet Text Summarizer | Yumon Studio",
    seoDescription:
      "Summarize prose into either a single lead sentence or three concise bullets tied back to their source sentences. Free on getfreeai.online.",
    category: "Text & Routing",
    modelNote: "10.4M-parameter Yumon fine-tune · I/O mode · 1-sentence or 3-bullets",
    whyUse: [
      "Enforces strict output format: either `1-sentence` or `3-bullets`.",
      "Studio ties summary lines back to the source sentences so you can verify grounding.",
      "Works over HTTP via POST /api/studio/run with zero API key.",
    ],
    limitations:
      "Trained on short-to-medium passages within a 512-token context window (up to 6,000 input characters).",
    sampleOutput: `- The Great Barrier Reef is the world's largest coral reef system.
- It spans more than 2,900 individual reefs and 900 islands in the Coral Sea.
- Its scale makes it visible from outer space.`,
  },
  extractor: {
    id: "extractor",
    slug: "structured-data-extractor",
    headline: "Free Structured Data Extractor",
    seoTitle: "Free Schema-Locked Text Extractor | Yumon Studio",
    seoDescription:
      "Extract contacts, invoices, events, or pricing plans from unstructured prose into fixed schemas, with every field checked against the source text.",
    category: "Text & Routing",
    modelNote: "10.4M-parameter Yumon fine-tune · I/O mode · 4 fixed extraction schemas",
    whyUse: [
      "Supports 4 fixed schemas: contacts (`name, role, company, city, email`), invoices (`invoice_id, vendor, amount, due_date`), events (`event, host, city, time`), and pricing (`plan, price, seats`).",
      "Every extracted field is checked against the input prose in the Studio UI.",
      "Fast, deterministic alternative to calling a frontier LLM for simple entity extraction.",
    ],
    limitations:
      "Only accepts the four schemas it was trained on; arbitrary JSON schemas are rejected with HTTP 400.",
    sampleOutput: `name: Rosa Diaz
role: head of growth
company: Pinecone Works
city: Denver
email: rosa@pineconeworks.com`,
  },
  categorizer: {
    id: "categorizer",
    slug: "market-categorizer",
    headline: "Free Startup & Idea Categorizer",
    seoTitle: "Free Market & Startup Categorizer | Yumon Studio",
    seoDescription:
      "Classify a product description into one of seven markets (fintech, healthcare, edtech, ecommerce, devtools, creative, productivity) with tags and signal words.",
    category: "Text & Routing",
    modelNote: "10.4M-parameter Yumon fine-tune · I/O mode · 7 market taxonomy",
    whyUse: [
      "Files any product pitch under `fintech`, `healthcare`, `edtech`, `ecommerce`, `devtools`, `creative`, or `productivity`.",
      "Surfaces tags and the specific words in your text that drove the classification.",
      "Great for tagging directories, intake forms, or product databases.",
    ],
    limitations:
      "Fixed 7-category taxonomy; niche verticals outside those seven map to the closest match.",
    sampleOutput: `category: fintech
tags: invoicing, freelancers, payments, budgeting
signals: budgeting app, send invoices, track payments`,
  },
};

export interface FullStation {
  station: Station;
  meta: StationMeta;
  index: number;
  promptExample: string;
  apiRequestBody: Record<string, unknown>;
}

function buildPromptExample(s: Station): string {
  if (s.mode === "gherkin" && s.opening) {
    return s.opening(s.example);
  }
  const ex = s.example as Record<string, string>;
  switch (s.id) {
    case "router":
      return `INPUT: route:\n${ex.text}\nTARGET:`;
    case "summarizer":
      return `INPUT: summarize (${ex.style}):\n${ex.text}\nTARGET:`;
    case "extractor":
      return `INPUT: extract (${ex.fields}):\n${ex.text}\nTARGET:`;
    case "categorizer":
      return `INPUT: categorize (fintech, healthcare, edtech, ecommerce, devtools, creative, productivity):\n${ex.text}\nTARGET:`;
    default:
      return ex.text ?? "";
  }
}

function buildApiRequestBody(s: Station, promptExample: string): Record<string, unknown> {
  const ex = s.example as Record<string, string>;
  if (s.mode === "gherkin") {
    return {
      specialist: s.id,
      text: promptExample,
      constrain: true,
    };
  }
  const options: Record<string, string> = {};
  if (s.id === "summarizer" && ex.style) options.style = ex.style;
  if (s.id === "extractor" && ex.fields) options.fields = ex.fields;
  return {
    specialist: s.id,
    text: ex.text,
    ...(Object.keys(options).length > 0 ? { options } : {}),
  };
}

export const ALL_STATIONS: FullStation[] = STATIONS.map((station, index) => {
  const promptExample = buildPromptExample(station);
  return {
    station,
    meta: STATION_META[station.id],
    index,
    promptExample,
    apiRequestBody: buildApiRequestBody(station, promptExample),
  };
});

export function getStationBySlug(slug: string): FullStation | undefined {
  return ALL_STATIONS.find((item) => item.meta.slug === slug);
}

export function getStationSlug(id: StationId): string {
  return STATION_META[id].slug;
}
