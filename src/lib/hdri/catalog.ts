import type { HdriCategorySlug, HdriSpec, LightPanelSpec } from "./types";

export interface HdriCategoryMeta {
  slug: HdriCategorySlug;
  label: string;
  description: string;
  count: number;
}

export const HDRI_CATEGORIES: HdriCategoryMeta[] = [
  { slug: "studio-softbox", label: "Studio Softboxes", description: "Photorealistic key, fill, rim strip & beauty ring rigs for product & character rendering.", count: 80 },
  { slug: "clear-sky", label: "Clear Daylight Skies", description: "High-EV midday solar discs, coastal skies, alpine daylight & azure atmospheres.", count: 80 },
  { slug: "sunset-dusk", label: "Golden Hour & Dusk", description: "Warm amber horizons, magenta twilight, desert sundown & dramatic rim skies.", count: 80 },
  { slug: "overcast-mist", label: "Overcast & Soft Mist", description: "Low-contrast overcast cloud decks, foggy valleys & even shadowless bounce light.", count: 80 },
  { slug: "neon-night", label: "Neon & Cyber Night", description: "Vibrant cyber neon tubes, wet asphalt reflections & moody night city light bars.", count: 80 },
  { slug: "architectural", label: "Architectural Interiors", description: "North window lofts, museum skylights, warm gallery spots & sunlit atriums.", count: 80 },
  { slug: "industrial", label: "Industrial & Hangar", description: "Clerestory warehouse bays, sci-fi airlock strips & warm foundry embers.", count: 80 },
  { slug: "chromatic", label: "Abstract & Chromatic", description: "Iridescent Fresnel sweeps, dual-gel contrast domes & specular showcase gradients.", count: 80 },
];

export const HDRI_CATEGORY_MAP = new Map<string, HdriCategoryMeta>(HDRI_CATEGORIES.map((c) => [c.slug, c]));

const REGIONS_OR_RIGS: Record<HdriCategorySlug, string[]> = {
  "studio-softbox": [
    "Octabox Key", "Dual Strip Rim", "Ring Beauty Dish", "Automotive Bay",
    "Cyclorama Cove", "Product Tabletop", "Jewelry Spotlight", "Split Monochrome",
    "Overhead Diffuser", "Clamshell Soft",
  ],
  "clear-sky": [
    "Mediterranean Noon", "Alpine Ridge", "Coastal Cliffside", "Arizona Mesa",
    "Pacific Horizon", "Nordic Fjord", "High Altitude", "Island Lagoon",
    "Sunlit Tundra", "Canyon Daylight",
  ],
  "sunset-dusk": [
    "Amber Horizon", "Crimson Dusk", "Lavender Twilight", "Sahara Sundown",
    "Autumn Golden Hour", "Volcanic Afterglow", "Pastel Dawn", "Apricot Horizon",
    "Velvet Blue Hour", "Copper Sunset",
  ],
  "overcast-mist": [
    "Diffused Cloud Deck", "Scandinavian Fog", "Rainy Courtyard", "Arctic Haze",
    "Misty Highlands", "Soft Studio Sky", "Winter Overcast", "Coastal Marine Layer",
    "Drizzle Horizon", "Ash Cloud",
  ],
  "neon-night": [
    "Tokyo Alley", "Cyberpunk Rain", "Arcade Corridor", "Vaporwave Grid",
    "Synth Club Stage", "Midnight Boulevard", "Laser Tunnel", "Crimson Club",
    "Bioluminescent Bay", "Neon Parking Deck",
  ],
  "architectural": [
    "North Loft Window", "Museum Atrium", "Concrete Skylight", "Gallery Tracklights",
    "Glass Conservatory", "Penthouse Dusk", "Minimal White Hall", "Timber Barn Daylight",
    "Subway Platform", "Library Reading Bay",
  ],
  "industrial": [
    "Warehouse Clerestory", "Orbital Hangar", "Foundry Forge", "Server Vault",
    "Turbine Hall", "Drydock Gantry", "Submarine Bulkhead", "Reactor Atrium",
    "Airlock Corridor", "Steel Mill",
  ],
  "chromatic": [
    "Prism Sweep", "Dual Gel Split", "Hologram Arc", "Opaline Ribbon",
    "Solar Flare Studio", "Mercury Vapor", "Cobalt Ember", "Aurora Curtain",
    "Studio Gel Tri", "Liquid Chrome",
  ],
};

const MOODS = [
  { tag: "Clean", tempShift: 0, gain: 1.0, contrast: "Balanced Studio" as const },
  { tag: "Warm", tempShift: -900, gain: 1.15, contrast: "Balanced Studio" as const },
  { tag: "Cool", tempShift: 1200, gain: 0.95, contrast: "Soft Diffused" as const },
  { tag: "Crisp", tempShift: 300, gain: 1.3, contrast: "High Contrast" as const },
  { tag: "Soft", tempShift: 100, gain: 0.78, contrast: "Soft Diffused" as const },
  { tag: "Hard Sun", tempShift: -400, gain: 1.55, contrast: "Extreme Sun" as const },
  { tag: "Moody", tempShift: 600, gain: 0.7, contrast: "High Contrast" as const },
  { tag: "Bright", tempShift: -100, gain: 1.4, contrast: "Extreme Sun" as const },
];

type RGB = [number, number, number];

function clampColor([r, g, b]: RGB, scale: number): RGB {
  return [
    Number((r * scale).toFixed(3)),
    Number((g * scale).toFixed(3)),
    Number((b * scale).toFixed(3)),
  ];
}

function buildRigLights(cat: HdriCategorySlug, seed: number, gain: number): LightPanelSpec[] {
  const shift = ((seed % 10) * 0.09) % 1;
  if (cat === "studio-softbox") {
    return [
      { shape: seed % 3 === 0 ? "ring" : "rect", u: (0.18 + shift) % 1, v: 0.28, width: 0.16, height: 0.22, color: [1.0, 0.98, 0.95], intensity: 8.5 * gain, softness: 0.45 },
      { shape: "strip", u: (0.72 + shift) % 1, v: 0.36, width: 0.06, height: 0.34, color: [0.76, 0.88, 1.0], intensity: 6.2 * gain, softness: 0.35 },
      { shape: "rect", u: 0.5, v: 0.1, width: 0.35, height: 0.12, color: [0.95, 0.97, 1.0], intensity: 4.0 * gain, softness: 0.7 },
    ];
  }
  if (cat === "neon-night") {
    const c1: RGB = seed % 2 === 0 ? [0.15, 0.92, 1.0] : [0.98, 0.25, 0.85];
    const c2: RGB = seed % 2 === 0 ? [1.0, 0.2, 0.65] : [0.35, 0.95, 0.55];
    return [
      { shape: "strip", u: (0.2 + shift) % 1, v: 0.42, width: 0.03, height: 0.36, color: c1, intensity: 11.5 * gain, softness: 0.3 },
      { shape: "strip", u: (0.65 + shift) % 1, v: 0.4, width: 0.03, height: 0.32, color: c2, intensity: 10.5 * gain, softness: 0.3 },
      { shape: "rect", u: (0.42 + shift) % 1, v: 0.48, width: 0.12, height: 0.06, color: [1.0, 0.8, 0.3], intensity: 6.0 * gain, softness: 0.5 },
    ];
  }
  if (cat === "architectural") {
    return [
      { shape: "rect", u: (0.25 + shift) % 1, v: 0.38, width: 0.22, height: 0.26, color: [0.9, 0.95, 1.0], intensity: 9.0 * gain, softness: 0.25 },
      { shape: "disc", u: 0.5, v: 0.12, width: 0.18, height: 0.12, color: [1.0, 0.92, 0.8], intensity: 5.5 * gain, softness: 0.6 },
    ];
  }
  if (cat === "industrial") {
    return [
      { shape: "strip", u: 0.15, v: 0.2, width: 0.22, height: 0.04, color: [1.0, 0.9, 0.72], intensity: 9.5 * gain, softness: 0.25 },
      { shape: "strip", u: 0.65, v: 0.2, width: 0.22, height: 0.04, color: [0.8, 0.92, 1.0], intensity: 8.0 * gain, softness: 0.25 },
      { shape: "disc", u: (0.4 + shift) % 1, v: 0.48, width: 0.08, height: 0.08, color: [1.0, 0.45, 0.15], intensity: 7.5 * gain, softness: 0.7 },
    ];
  }
  if (cat === "chromatic") {
    return [
      { shape: "strip", u: (0.12 + shift) % 1, v: 0.35, width: 0.14, height: 0.32, color: [0.95, 0.25, 0.75], intensity: 7.8 * gain, softness: 0.85 },
      { shape: "strip", u: (0.48 + shift) % 1, v: 0.32, width: 0.16, height: 0.3, color: [0.15, 0.85, 1.0], intensity: 8.2 * gain, softness: 0.85 },
      { shape: "disc", u: (0.82 + shift) % 1, v: 0.38, width: 0.15, height: 0.18, color: [1.0, 0.78, 0.2], intensity: 7.2 * gain, softness: 0.85 },
    ];
  }
  return [];
}

function makePreset(cat: HdriCategorySlug, baseName: string, moodIdx: number, rigIdx: number): HdriSpec {
  const mood = MOODS[moodIdx];
  const seed = rigIdx * 31 + moodIdx * 7 + cat.length * 13;
  const slug = `${cat}-${baseName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${mood.tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  let skyZenith: RGB = [0.22, 0.45, 0.88];
  let skyHorizon: RGB = [0.75, 0.86, 0.98];
  let groundHorizon: RGB = [0.25, 0.23, 0.2];
  let groundNadir: RGB = [0.08, 0.08, 0.09];
  let hasSun = true;
  let sunU = ((rigIdx * 0.11 + moodIdx * 0.07) % 1);
  let sunV = 0.22 + (moodIdx % 4) * 0.04;
  let sunColor: RGB = [1.0, 0.94, 0.84];
  let sunIntensity = 18 * mood.gain;
  let sunRadius = 0.028;
  let cloudDensity = (rigIdx % 5) * 0.18;
  let gridFloor = false;
  let baseKelvin = 5600;
  let evRange = 9.5;

  if (cat === "studio-softbox") {
    skyZenith = [0.05, 0.055, 0.065];
    skyHorizon = [0.12, 0.125, 0.14];
    groundHorizon = [0.09, 0.09, 0.1];
    groundNadir = [0.03, 0.03, 0.035];
    hasSun = false;
    cloudDensity = 0;
    gridFloor = rigIdx % 3 === 0;
    baseKelvin = 5400;
    evRange = 10.5;
  } else if (cat === "sunset-dusk") {
    skyZenith = clampColor([0.16, 0.22, 0.48], mood.gain * 0.9);
    skyHorizon = clampColor([1.15, 0.48, 0.22], mood.gain);
    groundHorizon = [0.22, 0.13, 0.1];
    groundNadir = [0.05, 0.04, 0.05];
    sunV = 0.41 + (moodIdx % 3) * 0.025;
    sunColor = [1.0, 0.56, 0.22];
    sunIntensity = 22 * mood.gain;
    sunRadius = 0.042;
    cloudDensity = 0.45;
    baseKelvin = 3400;
    evRange = 13.5;
  } else if (cat === "overcast-mist") {
    skyZenith = clampColor([0.52, 0.57, 0.62], mood.gain);
    skyHorizon = clampColor([0.68, 0.72, 0.76], mood.gain);
    groundHorizon = [0.28, 0.29, 0.3];
    groundNadir = [0.12, 0.13, 0.14];
    hasSun = false;
    cloudDensity = 0.85;
    baseKelvin = 6700;
    evRange = 5.5;
  } else if (cat === "neon-night") {
    skyZenith = [0.02, 0.025, 0.06];
    skyHorizon = [0.07, 0.04, 0.12];
    groundHorizon = [0.04, 0.035, 0.06];
    groundNadir = [0.015, 0.015, 0.02];
    hasSun = false;
    cloudDensity = 0.1;
    gridFloor = true;
    baseKelvin = 7800;
    evRange = 11.2;
  } else if (cat === "architectural") {
    skyZenith = [0.14, 0.16, 0.2];
    skyHorizon = [0.24, 0.25, 0.27];
    groundHorizon = [0.18, 0.17, 0.15];
    groundNadir = [0.08, 0.07, 0.06];
    hasSun = false;
    cloudDensity = 0;
    baseKelvin = 4900;
    evRange = 9.0;
  } else if (cat === "industrial") {
    skyZenith = [0.06, 0.07, 0.085];
    skyHorizon = [0.15, 0.14, 0.12];
    groundHorizon = [0.1, 0.09, 0.08];
    groundNadir = [0.03, 0.03, 0.03];
    hasSun = false;
    cloudDensity = 0;
    gridFloor = true;
    baseKelvin = 4200;
    evRange = 11.8;
  } else if (cat === "chromatic") {
    skyZenith = [0.08, 0.07, 0.16];
    skyHorizon = [0.16, 0.12, 0.24];
    groundHorizon = [0.09, 0.08, 0.14];
    groundNadir = [0.03, 0.03, 0.05];
    hasSun = false;
    cloudDensity = 0.2;
    baseKelvin = 6200;
    evRange = 10.2;
  } else {
    // clear-sky
    skyZenith = clampColor([0.18, 0.42, 0.92], mood.gain);
    skyHorizon = clampColor([0.65, 0.82, 0.99], mood.gain);
    groundHorizon = [0.3, 0.28, 0.24];
    groundNadir = [0.11, 0.1, 0.08];
    sunIntensity = 24 * mood.gain;
    evRange = 14.5;
  }

  return {
    slug,
    name: `${baseName} · ${mood.tag}`,
    category: cat,
    categoryLabel: HDRI_CATEGORY_MAP.get(cat)!.label,
    seed,
    kelvin: Math.max(2400, Math.min(9500, baseKelvin + mood.tempShift)),
    evRange: Number((evRange + (moodIdx % 3) * 0.8).toFixed(1)),
    contrastLabel: mood.contrast,
    skyZenith,
    skyHorizon,
    groundHorizon,
    groundNadir,
    hasSun,
    sunU,
    sunV,
    sunColor,
    sunIntensity,
    sunRadius,
    cloudDensity,
    gridFloor,
    lights: buildRigLights(cat, seed, mood.gain),
    tags: [cat, baseName.toLowerCase(), mood.tag.toLowerCase(), "hdri", "cc0", "3d environment"],
  };
}

export const HDRI_CATALOG: HdriSpec[] = (() => {
  const list: HdriSpec[] = [];
  for (const cat of HDRI_CATEGORIES) {
    const bases = REGIONS_OR_RIGS[cat.slug];
    for (let r = 0; r < bases.length; r++) {
      for (let m = 0; m < MOODS.length; m++) {
        list.push(makePreset(cat.slug, bases[r], m, r));
      }
    }
  }
  return list;
})();

const HDRI_MAP = new Map<string, HdriSpec>(HDRI_CATALOG.map((h) => [h.slug, h]));

export function getHdriBySlug(slug: string): HdriSpec | undefined {
  return HDRI_MAP.get(slug);
}
