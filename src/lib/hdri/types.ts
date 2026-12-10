export type HdriCategorySlug =
  | "studio-softbox"
  | "clear-sky"
  | "sunset-dusk"
  | "overcast-mist"
  | "neon-night"
  | "architectural"
  | "industrial"
  | "chromatic";

export interface LightPanelSpec {
  shape: "rect" | "ring" | "strip" | "disc";
  u: number; // 0..1 azimuth around equirectangular map
  v: number; // 0..1 vertical (0 = zenith, 0.5 = horizon, 1 = nadir)
  width: number;
  height: number;
  color: [number, number, number];
  intensity: number; // HDR radiance (e.g. 2..28)
  softness: number;
}

export interface HdriSpec {
  slug: string;
  name: string;
  category: HdriCategorySlug;
  categoryLabel: string;
  seed: number;
  kelvin: number;
  evRange: number;
  contrastLabel: "Soft Diffused" | "Balanced Studio" | "High Contrast" | "Extreme Sun";
  skyZenith: [number, number, number];
  skyHorizon: [number, number, number];
  groundHorizon: [number, number, number];
  groundNadir: [number, number, number];
  hasSun: boolean;
  sunU: number;
  sunV: number;
  sunColor: [number, number, number];
  sunIntensity: number;
  sunRadius: number;
  cloudDensity: number;
  gridFloor: boolean;
  lights: LightPanelSpec[];
  tags: string[];
}
