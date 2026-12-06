import type { StationId } from "@/components/studio/stations";

export interface ComparisonRow {
  criterion: string;
  getfreeai: string;
  competitor: string;
}

export interface ComparisonPageData {
  slug: string;
  competitor: string;
  competitorUrl: string;
  tagline: string;
  headline: string;
  seoTitle: string;
  seoDescription: string;
  stations: StationId[];
  summary: string;
  rows: ComparisonRow[];
  chooseGetfreeai: string[];
  chooseCompetitor: string[];
  verdict: string;
}

export const COMPARISONS: ComparisonPageData[] = [
  {
    slug: "meshy",
    competitor: "Meshy",
    competitorUrl: "https://www.meshy.ai",
    tagline: "Primitive-composed Three.js models vs cloud diffusion meshes",
    headline: "getfreeai.online vs Meshy",
    seoTitle: "getfreeai.online vs Meshy: Free 3D Asset Generation Compared",
    seoDescription:
      "Compare Yumon Studio's 63.7M-parameter 3D Asset station on getfreeai.online against Meshy for rapid 3D blocking, credits, mesh style, and Three.js output.",
    stations: ["asset_3d"],
    summary:
      "Meshy generates high-detail textured and rigged meshes in the cloud using a credit system. getfreeai.online's 3D Asset station uses a 63.7M-parameter Yumon model (DCA + Engram SOM) to compose objects step by step from Three.js primitives for free, with no account or queue.",
    rows: [
      { criterion: "Cost & Limits", getfreeai: "Free, no account, no credits", competitor: "Freemium credit system; paid tiers for higher volume" },
      { criterion: "Output Style", getfreeai: "Procedural Three.js primitives built step by step", competitor: "Sculpted organic/hard-surface meshes with PBR textures" },
      { criterion: "Model Size", getfreeai: "63.7M-parameter specialized checkpoint (int8)", competitor: "Large cloud diffusion / 3D reconstruction pipeline" },
      { criterion: "Categories", getfreeai: "12 fixed kinds (prop, furniture, vehicle, creature, etc.)", competitor: "Open-ended text and image-to-3D prompts" },
      { criterion: "Part Addressing", getfreeai: "Constrained decoding enforces unique part names", competitor: "Single merged mesh unless segmented/rigged" },
      { criterion: "Best For", getfreeai: "Instant greyboxing, prototypes, stylized primitive props", competitor: "Production game assets, characters, rigged GLBs" },
    ],
    chooseGetfreeai: [
      "You want instant 3D primitive layouts in Three.js without signing up or burning credits.",
      "You need clean, named sub-parts (spout, handle, base) rather than a single dense triangle soup.",
      "You are prototyping a game or scene and want fast iterations on props, furniture, or machines.",
    ],
    chooseCompetitor: [
      "You need photorealistic or sculpted organic characters, PBR textures, and auto-rigging.",
      "You want image-to-3D reconstruction or downloadable textured GLB/FBX files for final art.",
      "You already have a Meshy credit budget for production game assets.",
    ],
    verdict:
      "Use getfreeai.online for zero-cost primitive blocking and quick Three.js prototypes; use Meshy when you need textured, sculpted, or rigged final assets.",
  },
  {
    slug: "rosebud-ai",
    competitor: "Rosebud AI",
    competitorUrl: "https://rosebud.ai",
    tagline: "Deterministic Gherkin game rules vs LLM-written game scripts",
    headline: "getfreeai.online vs Rosebud AI",
    seoTitle: "getfreeai.online vs Rosebud AI: Free 2D Browser Game Generators",
    seoDescription:
      "Compare Yumon Studio's Game Logic station on getfreeai.online against Rosebud AI for building playable 2D browser games without accounts or syntax errors.",
    stations: ["game_logic"],
    summary:
      "Rosebud AI uses frontier LLMs to generate full JavaScript/Phaser game projects. getfreeai.online's Game Logic station uses a 10.4M-parameter Yumon model constrained to 86 Gherkin step templates that compile directly into a playable 2D canvas game.",
    rows: [
      { criterion: "Cost & Access", getfreeai: "Free, no login, no usage cap", competitor: "Account required; free tier with credit limits" },
      { criterion: "Output Format", getfreeai: "Readable Given/When/Then rules compiled to TS", competitor: "Generated JavaScript / Phaser / Three.js code" },
      { criterion: "Reliability", getfreeai: "Grammar-constrained: zero syntax errors", competitor: "Can hallucinate APIs or break between edits" },
      { criterion: "Editing", getfreeai: "Reroll individual Scenario rules or edit Gherkin", competitor: "Prompt-based code regeneration or manual JS edits" },
      { criterion: "Scope", getfreeai: "Small 2D arcade loops (gravity, solids, timers, score)", competitor: "2D and 3D games with custom shaders and assets" },
    ],
    chooseGetfreeai: [
      "You want a playable 2D game loop in seconds from a title and one-line goal, with no signup.",
      "You want readable rules you can tweak line by line without debugging generated JS.",
      "You are teaching game logic or testing an arcade mechanic quickly.",
    ],
    chooseCompetitor: [
      "You want custom Phaser/Three.js code, generated sprites, or multi-level 3D games.",
      "You are comfortable editing JavaScript when the model makes a mistake.",
    ],
    verdict:
      "Pick getfreeai.online for instant, zero-error 2D rule prototyping; pick Rosebud AI when you need full JS/asset generation for larger browser games.",
  },
  {
    slug: "v0",
    competitor: "v0",
    competitorUrl: "https://v0.app",
    tagline: "Gherkin wireframe storyboards vs React + Tailwind codegen",
    headline: "getfreeai.online vs v0",
    seoTitle: "getfreeai.online vs v0: Wireframe Storyboards vs React Codegen",
    seoDescription:
      "Compare Yumon Studio's UI Logic station on getfreeai.online against Vercel's v0 for planning app screens, user flows, and wireframes.",
    stations: ["ui_logic"],
    summary:
      "v0 generates styled React and Tailwind components from prompts. getfreeai.online's UI Logic station focuses earlier in the workflow: it writes screen behaviour as Gherkin scenarios and renders a wireframe storyboard with one frame per scenario.",
    rows: [
      { criterion: "Cost & Login", getfreeai: "Free, no account required", competitor: "Account required; free tier has message limits" },
      { criterion: "Output", getfreeai: "Gherkin scenarios + wireframe storyboard", competitor: "Production-style React / Next.js / Tailwind code" },
      { criterion: "Focus", getfreeai: "Screen states, user actions, and edge cases", competitor: "Visual layout, styling, and component markup" },
      { criterion: "Model Footprint", getfreeai: "10.4M-parameter specialist (365 UI templates)", competitor: "Frontier cloud LLM" },
    ],
    chooseGetfreeai: [
      "You want to map out screen flows and acceptance criteria before picking a UI framework.",
      "You want a fast, free wireframe storyboard from just an entity and a user role.",
    ],
    chooseCompetitor: [
      "You want copy-paste React, Tailwind, and shadcn/ui components ready for a Next.js repo.",
      "You are iterating on visual polish, responsive grids, and CSS details.",
    ],
    verdict:
      "Use getfreeai.online to lock down screen behaviour and user flows first; use v0 when you are ready to generate React UI code.",
  },
  {
    slug: "runway",
    competitor: "Runway",
    competitorUrl: "https://runwayml.com",
    tagline: "Scrubbable motion storyboards vs cloud pixel video generation",
    headline: "getfreeai.online vs Runway",
    seoTitle: "getfreeai.online vs Runway: Motion Storyboards vs AI Video",
    seoDescription:
      "Compare Yumon Studio's Motion station on getfreeai.online against Runway for planning promos, explainers, and 9:16 social reels without GPU credits.",
    stations: ["motion_video"],
    summary:
      "Runway renders pixel-level video clips on cloud GPUs and bills per second of generation. getfreeai.online's Motion station storyboards 8s–30s promos, explainers, and social reels at 30 fps and plays them back as a scrubbable typographic/shape preview.",
    rows: [
      { criterion: "Cost", getfreeai: "Free, unlimited runs", competitor: "Credit-based subscription per second of video" },
      { criterion: "Output", getfreeai: "Timed 30fps storyboard + scrubbable preview", competitor: "Rendered MP4 pixel video" },
      { criterion: "Formats", getfreeai: "16:9 (promo, explainer, title) and 9:16 (social reel)", competitor: "Text-to-video, image-to-video, camera controls" },
      { criterion: "Best For", getfreeai: "Pacing, copy timing, and motion design blocking", competitor: "Photorealistic or stylized video footage" },
    ],
    chooseGetfreeai: [
      "You want to block out a 15s promo or 9:16 reel structure and copy timing for free.",
      "You are preparing a storyboard before building in HyperFrames, Remotion, or After Effects.",
    ],
    chooseCompetitor: [
      "You need realistic or cinematic video clips that cannot be built with typography and shapes.",
    ],
    verdict:
      "Use getfreeai.online to plan pacing, beats, and motion copy at zero cost; use Runway when you need generated video footage.",
  },
  {
    slug: "swagger",
    competitor: "Swagger / Stoplight",
    competitorUrl: "https://swagger.io",
    tagline: "One-word CRUD endpoint tables vs full OpenAPI authoring",
    headline: "getfreeai.online vs Swagger",
    seoTitle: "getfreeai.online vs Swagger: Instant CRUD Specs vs OpenAPI",
    seoDescription:
      "Compare Yumon Studio's CRUD API station on getfreeai.online against Swagger and Stoplight for sketching REST endpoints and HTTP error statuses.",
    stations: ["crud_api"],
    summary:
      "Swagger and Stoplight are full OpenAPI design and documentation suites built around hand-authored YAML/JSON specs. getfreeai.online's CRUD API station takes a plural resource name and generates Gherkin HTTP scenarios rendered as an endpoint-and-status table.",
    rows: [
      { criterion: "Setup", getfreeai: "Type one resource name, run immediately", competitor: "Create project, author OpenAPI YAML/JSON" },
      { criterion: "Output", getfreeai: "Endpoint table with methods and error statuses", competitor: "Full OpenAPI 3.x spec, docs portal, mock server" },
      { criterion: "Cost", getfreeai: "Free, no account", competitor: "Free open-source tools; paid team/hosted tiers" },
      { criterion: "Best For", getfreeai: "30-second REST contract sanity checks", competitor: "Production API governance, auth, and SDK gen" },
    ],
    chooseGetfreeai: [
      "You want a quick endpoint and status-code checklist for a new resource in seconds.",
      "You prefer readable Gherkin scenarios over writing OpenAPI YAML by hand.",
    ],
    chooseCompetitor: [
      "You need formal OpenAPI 3.1 contracts, OAuth/JWT definitions, and client SDK generation.",
    ],
    verdict:
      "Sketch the initial CRUD surface in getfreeai.online, then formalize production schemas and auth in Swagger or Stoplight.",
  },
  {
    slug: "chatgpt",
    competitor: "ChatGPT",
    competitorUrl: "https://chatgpt.com",
    tagline: "10.4M-parameter single-purpose models vs a general frontier LLM",
    headline: "getfreeai.online vs ChatGPT for Structured Tasks",
    seoTitle: "getfreeai.online vs ChatGPT: Tiny Specialist Models vs Frontier AI",
    seoDescription:
      "Compare getfreeai.online's 12 fine-tuned Yumon models and free Studio API against ChatGPT for extraction, summarization, categorization, and routing.",
    stations: ["extractor", "summarizer", "categorizer", "router"],
    summary:
      "ChatGPT is a general-purpose frontier assistant. getfreeai.online takes the opposite approach: twelve tiny (10.4M–63.7M) fine-tuned Yumon checkpoints, each trained for one narrow task, exposed both in the browser and via a no-key HTTP API.",
    rows: [
      { criterion: "Auth & API Key", getfreeai: "None required in UI or /api/studio/run", competitor: "Account required; API billed per token" },
      { criterion: "Model Size", getfreeai: "10.4M–63.7M params (12–87 MB int8)", competitor: "Frontier-scale cloud models" },
      { criterion: "Output Discipline", getfreeai: "Fixed schemas, 1-sentence/3-bullets, or Gherkin grammars", competitor: "Prompt-steered; requires JSON mode or parsing" },
      { criterion: "Context & Reasoning", getfreeai: "512-token context; narrow task scope", competitor: "Large context; broad reasoning and coding" },
    ],
    chooseGetfreeai: [
      "You want fixed-schema extraction, 3-bullet summaries, or market categorization with zero API key setup.",
      "You want predictable, grammar-constrained outputs from a tiny open-weights stack.",
    ],
    chooseCompetitor: [
      "You need open-ended reasoning, multi-document analysis, or arbitrary custom schemas.",
    ],
    verdict:
      "Keep ChatGPT for complex reasoning and open-ended coding; use getfreeai.online when you want a free, zero-auth specialist for narrow structured tasks.",
  },
  {
    slug: "perplexity",
    competitor: "Perplexity",
    competitorUrl: "https://www.perplexity.ai",
    tagline: "Polite indie web index + tiny Yumon chat vs cloud answer engine",
    headline: "getfreeai.online vs Perplexity",
    seoTitle: "getfreeai.online vs Perplexity: Open Crawler Search vs Answer Engine",
    seoDescription:
      "Compare Yumon Search on getfreeai.online against Perplexity: Postgres full-text search with visible link tables beside a 10.4M-parameter Yumon chat.",
    stations: ["summarizer", "router"],
    summary:
      "Perplexity synthesizes answers across the broad web using large cloud models. getfreeai.online pairs a transparent, polite web crawler (seeded from indie and developer product URLs, ranked with Postgres tsvector) with a tiny 10.4M Yumon chat beside the results.",
    rows: [
      { criterion: "Interface", getfreeai: "1/3 Yumon chat + 2/3 sortable results sheet", competitor: "AI-synthesized answer first, citations alongside" },
      { criterion: "Index", getfreeai: "Polite crawler seeded from indie/dev product URLs", competitor: "Commercial web-scale search index" },
      { criterion: "Transparency", getfreeai: "Open-source crawler, PGlite/Postgres schema, and model", competitor: "Closed-source ranking and synthesis pipeline" },
      { criterion: "Cost & Login", getfreeai: "Free, no account", competitor: "Free tier with Pro limits and account prompts" },
    ],
    chooseGetfreeai: [
      "You want direct, sortable search results over indie tools and developer pages without an account.",
      "You care about inspecting the exact crawler, ranking query, and model weights behind your search.",
    ],
    chooseCompetitor: [
      "You need real-time news, broad consumer web coverage, or multi-hop research synthesis.",
    ],
    verdict:
      "Use Perplexity for broad web research; use getfreeai.online for transparent indie-tool search and side-by-side tiny AI.",
  },
];

export function getComparisonBySlug(slug: string): ComparisonPageData | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

export function getComparisonsForStation(stationId: StationId): ComparisonPageData[] {
  return COMPARISONS.filter((c) => c.stations.includes(stationId));
}
