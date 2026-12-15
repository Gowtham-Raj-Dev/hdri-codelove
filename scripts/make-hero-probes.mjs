/**
 * Pre-renders the home hero "light probe" (chrome + glass sphere on a glossy floor) for each backdrop sky.
 * Writes public/hero-probe/<slug>.webp (1200x1000) and <slug>-720.webp (720x600), transparent background.
 *
 *   node scripts/make-hero-probes.mjs            (Node 22.6+ with TypeScript type stripping)
 *
 * The slugs must match STAGE_PRESET_SLUGS in src/components/HeroOpticalLab.tsx.
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { getHdriBySlug } from "../src/lib/hdri/catalog.ts";
import { renderEquirectangularFloat } from "../src/lib/hdri/generator.ts";
import { makeProbeEnv, renderProbeScene } from "../src/lib/hdri/probe.ts";

const SLUGS = [
  "sunset-dusk-amber-horizon-clean",
  "clear-sky-island-lagoon-bright",
  "sunset-dusk-lavender-twilight-cool",
  "neon-night-vaporwave-grid-crisp",
  "clear-sky-arizona-mesa-crisp",
  "sunset-dusk-velvet-blue-hour-soft",
  "chromatic-aurora-curtain-clean",
  "overcast-mist-misty-highlands-soft",
];

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "hero-probe");
mkdirSync(outDir, { recursive: true });

const only = process.argv.slice(2);
for (const slug of only.length ? only : SLUGS) {
  const spec = getHdriBySlug(slug);
  if (!spec) throw new Error(`Unknown slug ${slug}`);
  const env = makeProbeEnv(renderEquirectangularFloat(spec, 2048, 1024), 2048, 1024);
  const W = 1200;
  const H = 1000;
  const img = { width: W, height: H, data: new Uint8ClampedArray(W * H * 4) };
  const t0 = Date.now();
  await renderProbeScene(env, img, () => false, { ss: 2, edgeFade: true });
  const raw = sharp(Buffer.from(img.data.buffer), { raw: { width: W, height: H, channels: 4 } });
  await raw.clone().webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(join(outDir, `${slug}.webp`));
  await raw
    .clone()
    .resize(720, 600, { kernel: "lanczos3" })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(join(outDir, `${slug}-720.webp`));
  console.log(`${slug}  ${Date.now() - t0} ms`);
}
