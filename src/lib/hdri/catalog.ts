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

/** Colour temperature filter for a mood: negative shift = warmer (amber), positive = cooler (blue). */
function kelvinTint([r, g, b]: RGB, tempShift: number): RGB {
  const t = Math.max(-1, Math.min(1, tempShift / 1200));
  const f: RGB = t < 0 ? [1, 1 + 0.14 * t, 1 + 0.34 * t] : [1 - 0.3 * t, 1 - 0.12 * t, 1];
  return [Number((r * f[0]).toFixed(3)), Number((g * f[1]).toFixed(3)), Number((b * f[2]).toFixed(3))];
}

/*
 * Per-rig room / backdrop colours (index = position in REGIONS_OR_RIGS), so every rig in a category has its own
 * look instead of the same grey room: a white cyc, a warm sand table, a teal rim set, a lilac clamshell...
 */
const STUDIO_BACKDROPS: RGB[] = [
  [0.12, 0.125, 0.14], // Octabox Key: charcoal
  [0.05, 0.14, 0.16], // Dual Strip Rim: deep teal
  [0.2, 0.09, 0.11], // Ring Beauty Dish: rose
  [0.07, 0.1, 0.19], // Automotive Bay: blue steel
  [0.3, 0.3, 0.31], // Cyclorama Cove: white cyc
  [0.25, 0.19, 0.13], // Product Tabletop: warm sand
  [0.035, 0.035, 0.045], // Jewelry Spotlight: black velvet
  [0.16, 0.16, 0.16], // Split Monochrome: mid grey
  [0.11, 0.17, 0.12], // Overhead Diffuser: sage
  [0.17, 0.12, 0.23], // Clamshell Soft: lilac
];

const ARCH_ROOMS: RGB[] = [
  [0.2, 0.23, 0.28], // North Loft Window: cool loft
  [0.3, 0.26, 0.2], // Museum Atrium: warm stone
  [0.22, 0.22, 0.23], // Concrete Skylight
  [0.3, 0.22, 0.15], // Gallery Tracklights: warm gallery
  [0.15, 0.26, 0.16], // Glass Conservatory: green
  [0.2, 0.14, 0.3], // Penthouse Dusk: violet dusk
  [0.36, 0.36, 0.37], // Minimal White Hall
  [0.3, 0.19, 0.11], // Timber Barn Daylight: wood
  [0.12, 0.22, 0.2], // Subway Platform: green tile
  [0.26, 0.17, 0.11], // Library Reading Bay: brown
];

const INDUSTRIAL_ROOMS: RGB[] = [
  [0.17, 0.14, 0.1], // Warehouse Clerestory: dusty
  [0.06, 0.09, 0.16], // Orbital Hangar: cold blue
  [0.24, 0.08, 0.03], // Foundry Forge: ember red
  [0.03, 0.1, 0.15], // Server Vault: cyan
  [0.09, 0.13, 0.11], // Turbine Hall: steel green
  [0.08, 0.12, 0.13], // Drydock Gantry: sea grey
  [0.1, 0.1, 0.05], // Submarine Bulkhead: olive
  [0.04, 0.16, 0.07], // Reactor Atrium: reactor green
  [0.14, 0.16, 0.19], // Airlock Corridor: cool white
  [0.22, 0.11, 0.04], // Steel Mill: orange glow
];

const OVERCAST_TINTS: RGB[] = [
  [1, 1, 1],
  [0.88, 0.95, 1.05],
  [0.78, 0.84, 0.92],
  [0.9, 1.0, 1.1],
  [0.88, 0.98, 0.9],
  [1.02, 1.0, 0.98],
  [0.86, 0.92, 1.04],
  [0.82, 0.92, 1.0],
  [0.8, 0.82, 0.86],
  [0.98, 0.92, 0.86],
];

/** Sunset rigs: [horizon, zenith] so a blue hour looks blue and a crimson dusk looks red. */
const SUNSET_SKIES: [RGB, RGB][] = [
  [[1.15, 0.48, 0.22], [0.16, 0.22, 0.48]], // Amber Horizon
  [[1.1, 0.26, 0.18], [0.2, 0.1, 0.3]], // Crimson Dusk
  [[0.72, 0.42, 0.88], [0.12, 0.12, 0.4]], // Lavender Twilight
  [[1.2, 0.62, 0.24], [0.24, 0.24, 0.42]], // Sahara Sundown
  [[1.2, 0.72, 0.3], [0.2, 0.3, 0.55]], // Autumn Golden Hour
  [[1.0, 0.22, 0.1], [0.12, 0.06, 0.14]], // Volcanic Afterglow
  [[1.05, 0.62, 0.62], [0.3, 0.36, 0.62]], // Pastel Dawn
  [[1.15, 0.64, 0.36], [0.22, 0.28, 0.52]], // Apricot Horizon
  [[0.42, 0.44, 0.88], [0.05, 0.08, 0.3]], // Velvet Blue Hour
  [[1.05, 0.44, 0.2], [0.18, 0.16, 0.36]], // Copper Sunset
];

const CLEAR_SKIES: [RGB, RGB][] = [
  [[0.65, 0.82, 0.99], [0.18, 0.42, 0.92]], // Mediterranean Noon
  [[0.72, 0.85, 1.0], [0.12, 0.34, 0.86]], // Alpine Ridge
  [[0.6, 0.84, 0.95], [0.14, 0.44, 0.88]], // Coastal Cliffside
  [[0.86, 0.8, 0.72], [0.2, 0.42, 0.85]], // Arizona Mesa
  [[0.62, 0.8, 0.98], [0.16, 0.38, 0.9]], // Pacific Horizon
  [[0.7, 0.82, 0.92], [0.2, 0.36, 0.7]], // Nordic Fjord
  [[0.6, 0.76, 1.0], [0.06, 0.22, 0.78]], // High Altitude
  [[0.55, 0.92, 0.95], [0.1, 0.5, 0.9]], // Island Lagoon
  [[0.8, 0.86, 0.95], [0.3, 0.5, 0.88]], // Sunlit Tundra
  [[0.9, 0.78, 0.66], [0.22, 0.44, 0.88]], // Canyon Daylight
];

const CLEAR_GROUNDS: RGB[] = [
  [0.3, 0.28, 0.24],
  [0.22, 0.26, 0.22],
  [0.24, 0.27, 0.25],
  [0.38, 0.24, 0.14],
  [0.2, 0.26, 0.3],
  [0.18, 0.22, 0.2],
  [0.26, 0.26, 0.28],
  [0.4, 0.36, 0.26],
  [0.32, 0.32, 0.3],
  [0.36, 0.22, 0.13],
];

/** Neon rigs: three light colours + the sky/haze colour of the street. */
const NEON_SETS: { lights: [RGB, RGB, RGB]; sky: RGB }[] = [
  { lights: [[0.15, 0.92, 1.0], [1.0, 0.2, 0.65], [1.0, 0.8, 0.3]], sky: [0.07, 0.04, 0.12] }, // Tokyo Alley
  { lights: [[0.98, 0.25, 0.85], [0.35, 0.95, 0.55], [0.3, 0.6, 1.0]], sky: [0.02, 0.07, 0.09] }, // Cyberpunk Rain
  { lights: [[1.0, 0.45, 0.1], [0.25, 0.45, 1.0], [1.0, 0.9, 0.4]], sky: [0.1, 0.045, 0.03] }, // Arcade Corridor
  { lights: [[1.0, 0.35, 0.75], [0.2, 0.9, 1.0], [0.75, 0.4, 1.0]], sky: [0.13, 0.04, 0.16] }, // Vaporwave Grid
  { lights: [[1.0, 0.15, 0.2], [0.6, 0.2, 1.0], [1.0, 0.6, 0.2]], sky: [0.1, 0.02, 0.06] }, // Synth Club Stage
  { lights: [[1.0, 0.7, 0.25], [0.25, 0.5, 1.0], [0.9, 0.9, 1.0]], sky: [0.03, 0.045, 0.11] }, // Midnight Boulevard
  { lights: [[0.2, 1.0, 0.3], [0.1, 1.0, 0.75], [0.7, 1.0, 0.2]], sky: [0.01, 0.07, 0.035] }, // Laser Tunnel
  { lights: [[1.0, 0.12, 0.15], [1.0, 0.45, 0.1], [1.0, 0.25, 0.5]], sky: [0.12, 0.02, 0.03] }, // Crimson Club
  { lights: [[0.1, 0.95, 1.0], [0.1, 1.0, 0.7], [0.4, 0.6, 1.0]], sky: [0.01, 0.06, 0.09] }, // Bioluminescent Bay
  { lights: [[1.0, 0.9, 0.2], [1.0, 0.25, 0.7], [0.3, 0.95, 1.0]], sky: [0.06, 0.05, 0.02] }, // Neon Parking Deck
];

/** Abstract / chromatic rigs: three gel colours + backdrop. */
const CHROMA_SETS: { lights: [RGB, RGB, RGB]; sky: RGB }[] = [
  { lights: [[0.95, 0.25, 0.75], [0.15, 0.85, 1.0], [1.0, 0.78, 0.2]], sky: [0.16, 0.12, 0.24] }, // Prism Sweep
  { lights: [[1.0, 0.2, 0.2], [0.2, 0.4, 1.0], [0.9, 0.9, 0.9]], sky: [0.12, 0.08, 0.16] }, // Dual Gel Split
  { lights: [[0.3, 1.0, 0.85], [0.7, 0.4, 1.0], [0.4, 0.8, 1.0]], sky: [0.06, 0.1, 0.16] }, // Hologram Arc
  { lights: [[1.0, 0.85, 0.9], [0.75, 0.9, 1.0], [1.0, 0.95, 0.75]], sky: [0.2, 0.18, 0.22] }, // Opaline Ribbon
  { lights: [[1.0, 0.55, 0.1], [1.0, 0.25, 0.1], [1.0, 0.85, 0.3]], sky: [0.16, 0.07, 0.04] }, // Solar Flare Studio
  { lights: [[0.7, 0.95, 0.85], [0.85, 0.9, 1.0], [0.6, 0.8, 0.75]], sky: [0.1, 0.13, 0.13] }, // Mercury Vapor
  { lights: [[0.15, 0.35, 1.0], [1.0, 0.45, 0.15], [0.3, 0.6, 1.0]], sky: [0.04, 0.06, 0.16] }, // Cobalt Ember
  { lights: [[0.2, 1.0, 0.55], [0.5, 0.3, 1.0], [0.2, 0.85, 1.0]], sky: [0.03, 0.09, 0.12] }, // Aurora Curtain
  { lights: [[1.0, 0.2, 0.3], [0.2, 1.0, 0.4], [0.3, 0.4, 1.0]], sky: [0.1, 0.1, 0.12] }, // Studio Gel Tri
  { lights: [[0.85, 0.88, 0.95], [1.0, 0.6, 0.85], [0.5, 0.8, 1.0]], sky: [0.12, 0.12, 0.16] }, // Liquid Chrome
];

function scaled(c: RGB, k: number): RGB {
  return clampColor(c, k);
}

function buildRigLights(cat: HdriCategorySlug, seed: number, gain: number, rigIdx: number): LightPanelSpec[] {
  const shift = ((seed % 10) * 0.09) % 1;
  if (cat === "studio-softbox") {
    return [
      { shape: seed % 3 === 0 ? "ring" : "rect", u: (0.18 + shift) % 1, v: 0.28, width: 0.16, height: 0.22, color: [1.0, 0.98, 0.95], intensity: 8.5 * gain, softness: 0.45 },
      { shape: "strip", u: (0.72 + shift) % 1, v: 0.36, width: 0.06, height: 0.34, color: [0.76, 0.88, 1.0], intensity: 6.2 * gain, softness: 0.35 },
      { shape: "rect", u: 0.5, v: 0.1, width: 0.35, height: 0.12, color: [0.95, 0.97, 1.0], intensity: 4.0 * gain, softness: 0.7 },
    ];
  }
  if (cat === "neon-night") {
    // Each rig has its own neon colour set (Tokyo cyan/magenta, laser green, crimson club...).
    const [c1, c2, c3] = NEON_SETS[rigIdx % NEON_SETS.length].lights;
    return [
      { shape: "strip", u: (0.2 + shift) % 1, v: 0.42, width: 0.03, height: 0.36, color: c1, intensity: 11.5 * gain, softness: 0.3 },
      { shape: "strip", u: (0.65 + shift) % 1, v: 0.4, width: 0.03, height: 0.32, color: c2, intensity: 10.5 * gain, softness: 0.3 },
      { shape: "rect", u: (0.42 + shift) % 1, v: 0.48, width: 0.12, height: 0.06, color: c3, intensity: 6.0 * gain, softness: 0.5 },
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
    const [c1, c2, c3] = CHROMA_SETS[rigIdx % CHROMA_SETS.length].lights;
    return [
      { shape: "strip", u: (0.12 + shift) % 1, v: 0.35, width: 0.14, height: 0.32, color: c1, intensity: 7.8 * gain, softness: 0.85 },
      { shape: "strip", u: (0.48 + shift) % 1, v: 0.32, width: 0.16, height: 0.3, color: c2, intensity: 8.2 * gain, softness: 0.85 },
      { shape: "disc", u: (0.82 + shift) % 1, v: 0.38, width: 0.15, height: 0.18, color: c3, intensity: 7.2 * gain, softness: 0.85 },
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
    const wall = kelvinTint(STUDIO_BACKDROPS[rigIdx % STUDIO_BACKDROPS.length], mood.tempShift);
    skyZenith = scaled(wall, 0.42);
    skyHorizon = wall;
    groundHorizon = scaled(wall, 0.75);
    groundNadir = scaled(wall, 0.25);
    hasSun = false;
    cloudDensity = 0;
    gridFloor = rigIdx % 3 === 0;
    baseKelvin = 5400;
    evRange = 10.5;
  } else if (cat === "sunset-dusk") {
    const [hz, zn] = SUNSET_SKIES[rigIdx % SUNSET_SKIES.length];
    skyZenith = clampColor(zn, mood.gain * 0.9);
    skyHorizon = clampColor(hz, mood.gain);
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
    const tint = kelvinTint(OVERCAST_TINTS[rigIdx % OVERCAST_TINTS.length], mood.tempShift);
    skyZenith = clampColor([0.52 * tint[0], 0.57 * tint[1], 0.62 * tint[2]], mood.gain);
    skyHorizon = clampColor([0.68 * tint[0], 0.72 * tint[1], 0.76 * tint[2]], mood.gain);
    groundHorizon = [0.28, 0.29, 0.3];
    groundNadir = [0.12, 0.13, 0.14];
    hasSun = false;
    cloudDensity = 0.85;
    baseKelvin = 6700;
    evRange = 5.5;
  } else if (cat === "neon-night") {
    const sky = NEON_SETS[rigIdx % NEON_SETS.length].sky;
    skyZenith = scaled(sky, 0.3);
    skyHorizon = sky;
    groundHorizon = scaled(sky, 0.55);
    groundNadir = [0.015, 0.015, 0.02];
    hasSun = false;
    cloudDensity = 0.1;
    gridFloor = true;
    baseKelvin = 7800;
    evRange = 11.2;
  } else if (cat === "architectural") {
    const room = kelvinTint(ARCH_ROOMS[rigIdx % ARCH_ROOMS.length], mood.tempShift);
    skyZenith = scaled(room, 0.6);
    skyHorizon = room;
    groundHorizon = scaled(room, 0.72);
    groundNadir = scaled(room, 0.3);
    hasSun = false;
    cloudDensity = 0;
    baseKelvin = 4900;
    evRange = 9.0;
  } else if (cat === "industrial") {
    const room = kelvinTint(INDUSTRIAL_ROOMS[rigIdx % INDUSTRIAL_ROOMS.length], mood.tempShift);
    skyZenith = scaled(room, 0.45);
    skyHorizon = room;
    groundHorizon = scaled(room, 0.65);
    groundNadir = scaled(room, 0.2);
    hasSun = false;
    cloudDensity = 0;
    gridFloor = true;
    baseKelvin = 4200;
    evRange = 11.8;
  } else if (cat === "chromatic") {
    const sky = CHROMA_SETS[rigIdx % CHROMA_SETS.length].sky;
    skyZenith = scaled(sky, 0.5);
    skyHorizon = sky;
    groundHorizon = scaled(sky, 0.58);
    groundNadir = [0.03, 0.03, 0.05];
    hasSun = false;
    cloudDensity = 0.2;
    baseKelvin = 6200;
    evRange = 10.2;
  } else {
    // clear-sky
    const [hz, zn] = CLEAR_SKIES[rigIdx % CLEAR_SKIES.length];
    skyZenith = clampColor(zn, mood.gain);
    skyHorizon = clampColor(hz, mood.gain);
    groundHorizon = CLEAR_GROUNDS[rigIdx % CLEAR_GROUNDS.length];
    groundNadir = scaled(groundHorizon, 0.36);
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
    lights:
      cat === "neon-night" || cat === "chromatic"
        ? buildRigLights(cat, seed, mood.gain, rigIdx)
        : buildRigLights(cat, seed, mood.gain, rigIdx).map((l) => ({ ...l, color: kelvinTint(l.color, mood.tempShift) })),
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

/** Colourful categories first, so the first rows of a mixed grid are bright and varied. */
const MIX_ORDER: HdriCategorySlug[] = [
  "sunset-dusk",
  "neon-night",
  "clear-sky",
  "chromatic",
  "architectural",
  "studio-softbox",
  "industrial",
  "overcast-mist",
];

/**
 * Display order for the library: categories interleaved (one of each per row of 8), and inside a category each
 * step moves to the next rig AND a different mood, so neighbours never look alike. HDRI_CATALOG keeps its
 * grouped order for the sitemap, llms.txt and "similar" lists.
 */
export const HDRI_MIXED: HdriSpec[] = (() => {
  const byCat = new Map<HdriCategorySlug, HdriSpec[]>();
  for (const h of HDRI_CATALOG) {
    const list = byCat.get(h.category) ?? [];
    list.push(h);
    byCat.set(h.category, list);
  }
  const out: HdriSpec[] = [];
  const rigs = 10;
  const moods = MOODS.length;
  for (let i = 0; i < rigs * moods; i++) {
    const r = i % rigs;
    const k = Math.floor(i / rigs);
    const m = (11 * k + r) % moods; // 11 is coprime with 8, so every (rig, mood) pair appears once
    // Rotate the category order each round so a category does not stay in the same grid column.
    const shift = (i * 3) % MIX_ORDER.length;
    for (let c = 0; c < MIX_ORDER.length; c++) {
      const cat = MIX_ORDER[(c + shift) % MIX_ORDER.length];
      const item = byCat.get(cat)?.[r * moods + m];
      if (item) out.push(item);
    }
  }
  return out;
})();

/** One representative environment per category, for the big category cards. */
export const CATEGORY_COVERS: Record<HdriCategorySlug, string> = {
  "studio-softbox": "studio-softbox-dual-strip-rim-warm",
  "clear-sky": "clear-sky-island-lagoon-bright",
  "sunset-dusk": "sunset-dusk-amber-horizon-clean",
  "overcast-mist": "overcast-mist-misty-highlands-soft",
  "neon-night": "neon-night-cyberpunk-rain-crisp",
  architectural: "architectural-glass-conservatory-clean",
  industrial: "industrial-foundry-forge-moody",
  chromatic: "chromatic-prism-sweep-clean",
};

export function categoryCover(slug: HdriCategorySlug): HdriSpec {
  return getHdriBySlug(CATEGORY_COVERS[slug]) ?? HDRI_CATALOG.find((h) => h.category === slug)!;
}
