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
  let amp = 0.5;
  let fx = x;
  let fy = y;
  for (let i = 0; i < 3; i++) {
    v += amp * smoothNoise(fx, fy, seed + i * 19);
    fx *= 2.04;
    fy *= 2.04;
    amp *= 0.5;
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
    if (dist <= 1) return 1;
    const fall = Math.max(0, 1 - (dist - 1) / Math.max(0.04, p.softness));
    return fall * fall;
  }

  if (p.shape === "ring") {
    const dist = Math.hypot(du / Math.max(0.005, hw), dv / Math.max(0.005, hh));
    const ringBand = Math.abs(dist - 0.78);
    const thick = 0.2 + p.softness * 0.15;
    if (ringBand < thick) return 1 - (ringBand / thick) * 0.35;
    return 0;
  }

  // rect or strip softbox with smooth feathered edge
  const ax = Math.max(0, Math.abs(du) - hw);
  const ay = Math.max(0, Math.abs(dv) - hh);
  const edge = Math.hypot(ax, ay);
  if (edge === 0) return 1;
  const feather = Math.max(0.006, p.softness * 0.08);
  const t = Math.max(0, 1 - edge / feather);
  return t * t;
}

export interface HdriRenderOverrides {
  sunAzimuthShift?: number;
  sunElevation?: number;
  exposureBoost?: number;
}

/**
 * Generates floating-point RGBA equirectangular HDR radiance data (Three.js FloatType compatible).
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

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const phi = v * Math.PI;
    const isSky = v <= 0.5;

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      let r = 0;
      let g = 0;
      let b = 0;

      if (isSky) {
        // v: 0 zenith -> 0.5 horizon
        const t = Math.pow(Math.max(0, 1 - v * 2), 0.72);
        const skyCol = mix3(spec.skyHorizon, spec.skyZenith, t);
        r = skyCol[0];
        g = skyCol[1];
        b = skyCol[2];

        // Optional atmospheric clouds on spherical coords
        if (spec.cloudDensity > 0.02) {
          const theta = u * Math.PI * 2;
          const sx = Math.cos(theta) * Math.sin(phi) * 2.2;
          const sz = Math.sin(theta) * Math.sin(phi) * 2.2;
          const cVal = fbm(sx + 4.1, sz + 1.7, spec.seed);
          const mask = Math.max(0, (cVal - (0.66 - spec.cloudDensity * 0.35)) * 2.6) * (1 - v * 1.4);
          if (mask > 0) {
            const cBright = spec.hasSun ? 1.55 : 1.15;
            r = r * (1 - Math.min(0.85, mask)) + spec.skyHorizon[0] * cBright * Math.min(0.85, mask);
            g = g * (1 - Math.min(0.85, mask)) + spec.skyHorizon[1] * cBright * Math.min(0.85, mask);
            b = b * (1 - Math.min(0.85, mask)) + spec.skyHorizon[2] * cBright * Math.min(0.85, mask);
          }
        }
      } else {
        // v: 0.5 horizon -> 1 nadir
        const t = Math.pow(Math.min(1, (v - 0.5) * 2), 0.8);
        const gnd = mix3(spec.groundHorizon, spec.groundNadir, t);
        r = gnd[0];
        g = gnd[1];
        b = gnd[2];

        if (spec.gridFloor && v < 0.85) {
          const gu = fract(u * 24);
          const gv = fract(v * 36);
          if (gu < 0.04 || gv < 0.05) {
            r *= 1.35;
            g *= 1.35;
            b *= 1.35;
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

      // Sun / Star / Hot key disc + halo
      if (spec.hasSun) {
        const du = wrapDu(u, sunU) * Math.sin(Math.max(0.15, phi));
        const dv = v - sunV;
        const ang = Math.hypot(du * 2, dv);
        if (ang < spec.sunRadius * 4.5) {
          const core = ang < spec.sunRadius ? 1 : Math.exp(-Math.pow((ang - spec.sunRadius) / (spec.sunRadius * 1.15), 2));
          const boost = spec.sunIntensity * (ang < spec.sunRadius ? 1 : 0.28) * core;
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
 * Draws tone-mapped HDRI onto an ImageData / Canvas element for preview or PNG download.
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
    // Emit non-repeating runs up to 128 bytes
    const chunk = Math.min(128, len - i);
    out.push(chunk);
    for (let k = 0; k < chunk; k++) {
      out.push(channelBytes[i + k]);
    }
    i += chunk;
  }
}

/**
 * Encodes Float32 RGBA data into a standard Radiance 32-bit RGBE (.hdr) file.
 */
export function encodeRadianceHdr(floatRgba: Float32Array, width: number, height: number): Uint8Array {
  const headerStr = `#?RADIANCE\n# Generated by HDRI Studio (hdri.codelove.in)\nFORMAT=32-bit_rle_rgbe\n\n-Y ${height} +X ${width}\n`;
  const headerBytes = new TextEncoder().encode(headerStr);
  const body: number[] = [];

  const rLine = new Uint8Array(width);
  const gLine = new Uint8Array(width);
  const bLine = new Uint8Array(width);
  const eLine = new Uint8Array(width);

  for (let y = 0; y < height; y++) {
    // New-style RLE header signature per scanline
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

/**
 * Generates a 6-face cubemap ZIP (px, nx, py, ny, pz, nz PNGs + metadata JSON).
 */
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
