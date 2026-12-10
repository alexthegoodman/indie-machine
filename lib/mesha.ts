import fs from "node:fs";
import path from "node:path";

export interface MeshaParam {
  id: string;
  label: string;
  type: "number" | "int" | "bool" | "enum" | "material" | "seed";
  default: unknown;
  current: unknown;
  group: string;
  visible: boolean;
  description?: string;
  unit?: string;
  step?: number;
  variation?: number;
  min?: number;
  max?: number;
  options?: string[];
  optionLabels?: Record<string, string>;
  materials?: string[];
  choices?: string[];
}

export interface MeshaPreset {
  name: string;
  values: Record<string, unknown>;
}

export interface MeshaRegion {
  id: string;
  label: string;
  material: string;
}

export interface MeshaVariant {
  label: string;
  kind: "default" | "preset" | "vary";
  preset: string | null;
  seed: number | null;
  args: string[];
}

export interface MeshaObject {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  slug: string;
  href: string;
  description: string;
  tags: string[];
  groups: { id: string; label: string }[];
  params: MeshaParam[];
  presets: MeshaPreset[];
  regions: MeshaRegion[];
  rules: (string | { check: string; message: string })[];
  limits: { maxTriangles?: number; maxSize?: number } | null;
  stats: {
    triangles: number;
    vertices: number;
    parts: number;
    dimensions: { width: number; height: number; depth: number } | null;
  };
  image: {
    src: string;
    width: number;
    height: number;
  };
  variants: MeshaVariant[];
}

export interface MeshaCategory {
  slug: string;
  name: string;
  count: number;
}

export interface MeshaCatalog {
  generatedAt: string;
  cliVersion: string;
  totalObjects: number;
  categories: MeshaCategory[];
  objects: MeshaObject[];
}

let cachedCatalog: MeshaCatalog | null = null;

export function getMeshaCatalog(): MeshaCatalog {
  if (cachedCatalog) return cachedCatalog;
  const filePath = path.join(process.cwd(), "generated", "mesha-catalog.json");
  const raw = fs.readFileSync(filePath, "utf8");
  cachedCatalog = JSON.parse(raw) as MeshaCatalog;
  return cachedCatalog;
}

export function getMeshaCategories(): MeshaCategory[] {
  return getMeshaCatalog().categories;
}

export function getMeshaCategory(categorySlug: string): MeshaCategory | undefined {
  return getMeshaCategories().find((c) => c.slug === categorySlug);
}

export function getMeshaObjects(): MeshaObject[] {
  return getMeshaCatalog().objects;
}

export function getMeshaObjectsByCategory(categorySlug: string): MeshaObject[] {
  return getMeshaObjects().filter((o) => o.categorySlug === categorySlug);
}

export function getMeshaObject(categorySlug: string, slug: string): MeshaObject | undefined {
  return getMeshaObjects().find((o) => o.categorySlug === categorySlug && o.slug === slug);
}

export function getRelatedMeshaObjects(obj: MeshaObject, limit = 4): MeshaObject[] {
  const tagSet = new Set(obj.tags);
  return getMeshaObjects()
    .filter((o) => o.id !== obj.id)
    .map((o) => {
      let score = o.categorySlug === obj.categorySlug ? 3 : 0;
      for (const t of o.tags) {
        if (tagSet.has(t)) score += 1;
      }
      return { o, score };
    })
    .sort((a, b) => b.score - a.score || a.o.name.localeCompare(b.o.name))
    .slice(0, limit)
    .map((x) => x.o);
}

export const CATEGORY_BLURBS: Record<string, string> = {
  people:
    "Procedural human figures, posed characters, and armor/garment kits with anatomical proportions and configurable outfits.",
  furniture:
    "Parametric chairs, tables, desks, cabinets, beds, and shelving with configurable joinery, dimensions, and wood/fabric finishes.",
  household:
    "Everyday interior props—kitchenware, electronics, plumbing fixtures, desk supplies, and vessels—with rule-checked proportions.",
  architecture:
    "Modular buildings, facades, doors, windows, towers, and shrines spanning rustic, classical, and sci-fi/wasteland biomes.",
  transport:
    "Procedural vehicles, heavy machinery, watercraft, and aircraft with configurable wheels, cabs, hulls, and rigs.",
  street:
    "Urban and exterior dressing: streetlamps, bollards, benches, vending machines, signage, fences, and utility props.",
  mechanical:
    "Precision-style hardware and industrial parts including gears, bolts, valves, pipes, and mechanical assemblies.",
  nature:
    "Organic flora and terrain props—palms, broadleaf trees, ferns, rocks, and ground cover—with seeded wind/gnarl variation.",
};
