import { zipSync } from "fflate";
import type { HdriSpec, LightPanelSpec } from "./types";

function fract(x: number) {
  return x - Math.floor(x);
}

function hash2(x: number, y: number, seed: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return fract(n);
}

function smoothNoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number) {
  let v = 0;
  let amp = 0.52;
  let fx = x;
  let fy = y;
  for (let i = 0; i < 4; i++) {
    v += amp * smoothNoise(fx, fy, seed + i * 23);
    fx *= 2.08;
    fy *= 2.08;
    amp *= 0.48;
  }
  return v;
}

function mix3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function wrapDu(a: number, b: number) {
  let d = a - b;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}

function samplePanel(p: LightPanelSpec, u: number, v: number): number {
  const du = wrapDu(u, p.u);
  const dv = v - p.v;
  const hw = p.width * 0.5;
  const hh = p.height * 0.5;

  if (p.shape === "disc") {
    const dist = Math.hypot(du / Math.max(0.005, hw), dv / Math.max(0.005, hh));
    if (dist <= 1) {
      // Realistic center-hot diffuser scrim dome falloff
      return 1.15 - dist * dist * 0.32;
    }
    const fall = Math.max(0, 1 - (dist - 1) / Math.max(0.05, p.softness));
    return fall * fall * 0.8;
  }

  if (p.shape === "ring") {
    const dist = Math.hypot(du / Math.max(0.005, hw), dv / Math.max(0.005, hh));
    const ringBand = Math.abs(dist - 0.78);
    const thick = 0.19 + p.softness * 0.14;
    if (ringBand < thick) return 1.1 - (ringBand / thick) * 0.45;
    return 0;
  }

  // Softbox / window / strip with subtle structural frame & hot inner core
  const nx = Math.abs(du) / Math.max(0.005, hw);
  const ny = Math.abs(dv) / Math.max(0.005, hh);
  if (nx <= 1 && ny <= 1) {
    const centerGlow = 1.12 - 0.25 * (nx * nx * 0.5 + ny * ny * 0.5);
    // Subtle dark mullion divider for architectural large windows
    if (p.width > 0.19 && Math.abs(du) < 0.004) return 0.18;
    return centerGlow;
  }
  const ax = Math.max(0, Math.abs(du) - hw);
  const ay = Math.max(0, Math.abs(dv) - hh);
  const edge = Math.hypot(ax, ay);
  const feather = Math.max(0.008, p.softness * 0.09);
  const t = Math.max(0, 1 - edge / feather);
  return t * t * 0.75;
}

export interface HdriRenderOverrides {
  sunAzimuthShift?: number;
  sunElevation?: number;
  exposureBoost?: number;
}

/**
 * Generates photorealistic floating-point RGBA equirectangular HDR radiance data.
 */
export function renderEquirectangularFloat(
  spec: HdriSpec,
  width: number,
  height: number,
  overrides?: HdriRenderOverrides
): Float32Array {
  const out = new Float32Array(width * height * 4);
  const azShift = overrides?.sunAzimuthShift ?? 0;
  const sunU = fract(spec.sunU + azShift);
  const sunV = overrides?.sunElevation ?? spec.sunV;
  const gain = Math.pow(2, overrides?.exposureBoost ?? 0);

  const isIndoorRoom =
    spec.category === "studio-softbox" ||
    spec.category === "architectural" ||
    spec.category === "industrial" ||
    spec.category === "neon-night";

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const phi = v * Math.PI;
    const isSky = v <= 0.5;

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const theta = u * Math.PI * 2;
      let r = 0;
      let g = 0;
      let b = 0;

      if (isSky) {
        const elev = Math.max(0, 1 - v * 2);
        const skyCol = mix3(spec.skyHorizon, spec.skyZenith, Math.pow(elev, 0.68));
        r = skyCol[0];
        g = skyCol[1];
        b = skyCol[2];

        // Atmospheric Mie solar horizon scatter for outdoor & dusk skies
        if (spec.hasSun) {
          const sunAzDiff = Math.cos(wrapDu(u, sunU) * Math.PI * 2);
          const horizonScat = Math.pow(Math.max(0, sunAzDiff * 0.5 + 0.5), 2.5) * Math.pow(1 - elev, 1.8) * 0.55;
          r += spec.sunColor[0] * horizonScat;
          g += spec.sunColor[1] * horizonScat;
          b += spec.sunColor[2] * horizonScat;
        }

        // Spherical volumetric cloud strata
        if (spec.cloudDensity > 0.02) {
          const sx = Math.cos(theta) * Math.sin(phi) * 2.4;
          const sz = Math.sin(theta) * Math.sin(phi) * 2.4;
          const cVal = fbm(sx + 4.3, sz + 1.9, spec.seed);
          const edgeMask = Math.max(0, (cVal - (0.64 - spec.cloudDensity * 0.34)) * 2.75) * (1 - v * 1.35);
          if (edgeMask > 0) {
            const m = Math.min(0.9, edgeMask);
            const cloudLight = spec.hasSun ? 1.7 : 1.25;
            r = r * (1 - m) + spec.skyHorizon[0] * cloudLight * m;
            g = g * (1 - m) + spec.skyHorizon[1] * cloudLight * m;
            b = b * (1 - m) + spec.skyHorizon[2] * cloudLight * m;
          }
        }

        // Indoor subtle architectural structural seams / ceiling bay depth
        if (isIndoorRoom) {
          const colWave = 0.88 + 0.12 * Math.cos(theta * 4 + spec.seed);
          r *= colWave;
          g *= colWave;
          b *= colWave;
          if (v > 0.44) {
            // Cyclorama horizon cove soft transition
            const cove = (v - 0.44) / 0.06;
            r *= 1 - cove * 0.25;
            g *= 1 - cove * 0.25;
            b *= 1 - cove * 0.25;
          }
        }
      } else {
        // Ground / Studio floor perspective bounce
        const t = Math.pow(Math.min(1, (v - 0.5) * 2), 0.72);
        const gnd = mix3(spec.groundHorizon, spec.groundNadir, t);
        r = gnd[0];
        g = gnd[1];
        b = gnd[2];

        // Solar ground glint path
        if (spec.hasSun) {
          const azMatch = Math.pow(Math.max(0, Math.cos(wrapDu(u, sunU) * Math.PI * 2)), 4);
          const bounce = azMatch * Math.exp(-(v - 0.5) * 6) * 0.65;
          r += spec.sunColor[0] * bounce;
          g += spec.sunColor[1] * bounce;
          b += spec.sunColor[2] * bounce;
        }

        // Studio / Industrial / Neon perspective grid floor
        if (spec.gridFloor && v < 0.92) {
          const proj = 1 / Math.max(0.06, Math.tan((v - 0.5) * Math.PI));
          const gx = Math.abs(fract(Math.cos(theta) * proj * 0.35) - 0.5);
          const gz = Math.abs(fract(Math.sin(theta) * proj * 0.35) - 0.5);
          if (gx < 0.035 || gz < 0.035) {
            const fade = Math.max(0, 1 - (v - 0.5) * 2.2);
            r += spec.skyHorizon[0] * 0.28 * fade;
            g += spec.skyHorizon[1] * 0.28 * fade;
            b += spec.skyHorizon[2] * 0.28 * fade;
          }
        }
      }

      // Softboxes, windows, neon strips, beauty rings
      for (let i = 0; i < spec.lights.length; i++) {
        const panel = spec.lights[i];
        const shiftedPanel: LightPanelSpec =
          azShift !== 0 ? { ...panel, u: fract(panel.u + azShift) } : panel;
        const w = samplePanel(shiftedPanel, u, v);
        if (w > 0.001) {
          r += panel.color[0] * panel.intensity * w;
          g += panel.color[1] * panel.intensity * w;
          b += panel.color[2] * panel.intensity * w;
        }
      }

      // Sun disc + optical Mie corona
      if (spec.hasSun) {
        const du = wrapDu(u, sunU) * Math.sin(Math.max(0.15, phi));
        const dv = v - sunV;
        const ang = Math.hypot(du * 2, dv);
        if (ang < spec.sunRadius * 6.5) {
          const inDisc = ang < spec.sunRadius;
          const halo = Math.exp(-Math.pow(ang / (spec.sunRadius * 2.1), 1.6)) * 0.35;
          const boost = spec.sunIntensity * (inDisc ? 1.0 : halo);
          r += spec.sunColor[0] * boost;
          g += spec.sunColor[1] * boost;
          b += spec.sunColor[2] * boost;
        }
      }

      const off = (y * width + x) * 4;
      out[off] = r * gain;
      out[off + 1] = g * gain;
      out[off + 2] = b * gain;
      out[off + 3] = 1;
    }
  }

  return out;
}

function acesToneMap(v: number): number {
  const x = Math.max(0, v);
  const mapped = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return Math.pow(Math.min(1, Math.max(0, mapped)), 1 / 2.2);
}

/**
 * Draws tone-mapped HDRI onto a Canvas element for preview or PNG download.
 */
export function renderToneMappedCanvas(
  floatRgba: Float32Array,
  width: number,
  height: number,
  exposureEV = 0
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(width, height);
  const exp = Math.pow(2, exposureEV);

  for (let i = 0; i < width * height; i++) {
    const o = i * 4;
    img.data[o] = Math.round(acesToneMap(floatRgba[o] * exp) * 255);
    img.data[o + 1] = Math.round(acesToneMap(floatRgba[o + 1] * exp) * 255);
    img.data[o + 2] = Math.round(acesToneMap(floatRgba[o + 2] * exp) * 255);
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Renders a crisp specular Metallic Chrome Light-Probe Sphere canvas directly from Float32 equirectangular radiance.
 */
export function renderChromeSphereCanvas(
  floatRgba: Float32Array,
  eqW: number,
  eqH: number,
  size: number,
  exposureEV = 0
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const exp = Math.pow(2, exposureEV);

  for (let y = 0; y < size; y++) {
    const ny = 1 - ((y + 0.5) / size) * 2;
    for (let x = 0; x < size; x++) {
      const nx = ((x + 0.5) / size) * 2 - 1;
      const r2 = nx * nx + ny * ny;
      const o = (y * size + x) * 4;
      if (r2 > 1) {
        img.data[o] = 0;
        img.data[o + 1] = 0;
        img.data[o + 2] = 0;
        img.data[o + 3] = 0;
        continue;
      }
      const nz = Math.sqrt(Math.max(0, 1 - r2));
      // Reflect view vector V = (0, 0, 1) around normal N = (nx, ny, nz): R = 2(N.V)N - V
      const rx = 2 * nz * nx;
      const ry = 2 * nz * ny;
      const rz = 2 * nz * nz - 1;

      const u = fract(Math.atan2(rz, rx) / (Math.PI * 2) + 0.5);
      const v = Math.acos(Math.max(-1, Math.min(1, ry))) / Math.PI;
      const px = Math.min(eqW - 1, Math.max(0, Math.floor(u * eqW)));
      const py = Math.min(eqH - 1, Math.max(0, Math.floor(v * eqH)));
      const srcO = (py * eqW + px) * 4;

      // Subtle Fresnel metallic rim sheen
      const fresnel = 0.88 + 0.12 * Math.pow(1 - nz, 3);
      img.data[o] = Math.round(acesToneMap(floatRgba[srcO] * exp * fresnel) * 255);
      img.data[o + 1] = Math.round(acesToneMap(floatRgba[srcO + 1] * exp * fresnel) * 255);
      img.data[o + 2] = Math.round(acesToneMap(floatRgba[srcO + 2] * exp * fresnel) * 255);
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function floatToRgbe(r: number, g: number, b: number): [number, number, number, number] {
  const v = Math.max(r, g, b);
  if (v < 1e-32) return [0, 0, 0, 0];
  const exp = Math.floor(Math.log2(v)) + 1;
  const scale = (256.0 / Math.pow(2, exp)) * 0.9999999;
  return [
    Math.min(255, Math.max(0, Math.floor(r * scale))),
    Math.min(255, Math.max(0, Math.floor(g * scale))),
    Math.min(255, Math.max(0, Math.floor(b * scale))),
    Math.min(255, Math.max(0, exp + 128)),
  ];
}

function writeRleChannel(channelBytes: Uint8Array, out: number[]) {
  const len = channelBytes.length;
  let i = 0;
  while (i < len) {
    const chunk = Math.min(128, len - i);
    out.push(chunk);
    for (let k = 0; k < chunk; k++) {
      out.push(channelBytes[i + k]);
    }
    i += chunk;
  }
}

export function encodeRadianceHdr(floatRgba: Float32Array, width: number, height: number): Uint8Array {
  const headerStr = `#?RADIANCE\n# Generated by HDRI Studio (hdri.codelove.in)\nFORMAT=32-bit_rle_rgbe\n\n-Y ${height} +X ${width}\n`;
  const headerBytes = new TextEncoder().encode(headerStr);
  const body: number[] = [];

  const rLine = new Uint8Array(width);
  const gLine = new Uint8Array(width);
  const bLine = new Uint8Array(width);
  const eLine = new Uint8Array(width);

  for (let y = 0; y < height; y++) {
    body.push(2, 2, (width >> 8) & 0xff, width & 0xff);
    for (let x = 0; x < width; x++) {
      const off = (y * width + x) * 4;
      const [r, g, b, e] = floatToRgbe(floatRgba[off], floatRgba[off + 1], floatRgba[off + 2]);
      rLine[x] = r;
      gLine[x] = g;
      bLine[x] = b;
      eLine[x] = e;
    }
    writeRleChannel(rLine, body);
    writeRleChannel(gLine, body);
    writeRleChannel(bLine, body);
    writeRleChannel(eLine, body);
  }

  const res = new Uint8Array(headerBytes.length + body.length);
  res.set(headerBytes, 0);
  res.set(body, headerBytes.length);
  return res;
}

function sampleEquiBilinear(
  floatRgba: Float32Array,
  eqW: number,
  eqH: number,
  dx: number,
  dy: number,
  dz: number
): [number, number, number] {
  const len = Math.hypot(dx, dy, dz) || 1;
  const nx = dx / len;
  const ny = dy / len;
  const nz = dz / len;
  const u = fract(Math.atan2(nz, nx) / (Math.PI * 2) + 0.5);
  const v = Math.acos(Math.max(-1, Math.min(1, ny))) / Math.PI;
  const px = Math.min(eqW - 1, Math.max(0, Math.floor(u * eqW)));
  const py = Math.min(eqH - 1, Math.max(0, Math.floor(v * eqH)));
  const off = (py * eqW + px) * 4;
  return [floatRgba[off], floatRgba[off + 1], floatRgba[off + 2]];
}

export async function exportCubemapZip(
  floatRgba: Float32Array,
  eqW: number,
  eqH: number,
  faceSize: number,
  exposureEV: number,
  spec: HdriSpec
): Promise<Uint8Array> {
  const faces: [string, (s: number, t: number) => [number, number, number]][] = [
    ["px", (s, t) => [1, -t, -s]],
    ["nx", (s, t) => [-1, -t, s]],
    ["py", (s, t) => [s, 1, t]],
    ["ny", (s, t) => [s, -1, -t]],
    ["pz", (s, t) => [s, -t, 1]],
    ["nz", (s, t) => [-s, -t, -1]],
  ];

  const exp = Math.pow(2, exposureEV);
  const files: Record<string, Uint8Array> = {};

  for (const [name, dirFn] of faces) {
    const canvas = document.createElement("canvas");
    canvas.width = faceSize;
    canvas.height = faceSize;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(faceSize, faceSize);
    for (let y = 0; y < faceSize; y++) {
      const t = ((y + 0.5) / faceSize) * 2 - 1;
      for (let x = 0; x < faceSize; x++) {
        const s = ((x + 0.5) / faceSize) * 2 - 1;
        const [dx, dy, dz] = dirFn(s, t);
        const [r, g, b] = sampleEquiBilinear(floatRgba, eqW, eqH, dx, dy, dz);
        const o = (y * faceSize + x) * 4;
        img.data[o] = Math.round(acesToneMap(r * exp) * 255);
        img.data[o + 1] = Math.round(acesToneMap(g * exp) * 255);
        img.data[o + 2] = Math.round(acesToneMap(b * exp) * 255);
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b!), "image/png"));
    files[`${spec.slug}-${name}.png`] = new Uint8Array(await blob.arrayBuffer());
  }

  files["hdri-metadata.json"] = new TextEncoder().encode(
    JSON.stringify(
      {
        name: spec.name,
        slug: spec.slug,
        kelvin: spec.kelvin,
        evRange: spec.evRange,
        license: "CC0-1.0",
        source: "https://hdri.codelove.in",
      },
      null,
      2
    )
  );

  return zipSync(files, { level: 6 });
}
