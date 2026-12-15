/**
 * Tiny CPU ray tracer for the home hero: a big chrome sphere and a glass sphere on a glossy black floor,
 * lit by (and reflecting) an equirectangular HDRI. Pure math, no WebGL, so it is light on RAM and the
 * reflections stay pin-sharp. Rendered in row chunks so the page never freezes.
 */

type V3 = [number, number, number];

interface Sphere {
  c: V3;
  r: number;
  kind: "chrome" | "glass";
}

const SPHERES: Sphere[] = [
  { c: [-0.5, 0.86, 0], r: 0.86, kind: "chrome" },
  { c: [0.98, 0.5, 0.78], r: 0.5, kind: "glass" },
];

const FLOOR_CENTER: [number, number] = [0.2, 0.35];
const FLOOR_FULL = 0.5;
const FLOOR_END = 2.9;
const EPS = 1e-4;

function dot(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function norm(a: V3): V3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
function reflect(d: V3, n: V3): V3 {
  const k = 2 * dot(d, n);
  return [d[0] - k * n[0], d[1] - k * n[1], d[2] - k * n[2]];
}
function smooth(e0: number, e1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function aces(v: number) {
  const x = Math.max(0, v);
  const m = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return Math.pow(Math.min(1, Math.max(0, m)), 1 / 2.2);
}

function hitSphere(ro: V3, rd: V3, s: Sphere): number {
  const ox = ro[0] - s.c[0];
  const oy = ro[1] - s.c[1];
  const oz = ro[2] - s.c[2];
  const b = ox * rd[0] + oy * rd[1] + oz * rd[2];
  const c = ox * ox + oy * oy + oz * oz - s.r * s.r;
  const h = b * b - c;
  if (h < 0) return -1;
  const sq = Math.sqrt(h);
  const t = -b - sq;
  if (t > EPS) return t;
  const t2 = -b + sq;
  return t2 > EPS ? t2 : -1;
}

export interface ProbeEnv {
  data: Float32Array;
  w: number;
  h: number;
  avg: V3;
}

export function makeProbeEnv(data: Float32Array, w: number, h: number): ProbeEnv {
  // Average of the upper hemisphere, used as the floor's ambient light.
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = 0; y < h / 2; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const o = (y * w + x) * 4;
      r += Math.min(4, data[o]);
      g += Math.min(4, data[o + 1]);
      b += Math.min(4, data[o + 2]);
      n++;
    }
  }
  return { data, w, h, avg: [r / n, g / n, b / n] };
}

function envSample(env: ProbeEnv, d: V3): V3 {
  const u = Math.atan2(d[2], d[0]) / (Math.PI * 2) + 0.5;
  const v = Math.acos(Math.max(-1, Math.min(1, d[1]))) / Math.PI;
  const fx = (u - Math.floor(u)) * env.w - 0.5;
  const fy = Math.min(env.h - 1, Math.max(0, v * env.h - 0.5));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const xa = ((x0 % env.w) + env.w) % env.w;
  const xb = (xa + 1) % env.w;
  const ya = y0;
  const yb = Math.min(env.h - 1, y0 + 1);
  const D = env.data;
  const o00 = (ya * env.w + xa) * 4;
  const o10 = (ya * env.w + xb) * 4;
  const o01 = (yb * env.w + xa) * 4;
  const o11 = (yb * env.w + xb) * 4;
  const out: V3 = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const top = D[o00 + k] * (1 - tx) + D[o10 + k] * tx;
    const bot = D[o01 + k] * (1 - tx) + D[o11 + k] * tx;
    out[k] = top * (1 - ty) + bot * ty;
  }
  return out;
}

/** Returns linear RGB + coverage alpha (alpha < 1 only for the fading floor / empty background). */
function trace(env: ProbeEnv, ro: V3, rd: V3, depth: number): [number, number, number, number] {
  let tMin = Infinity;
  let hit: Sphere | null = null;
  for (const s of SPHERES) {
    const t = hitSphere(ro, rd, s);
    if (t > 0 && t < tMin) {
      tMin = t;
      hit = s;
    }
  }
  let tFloor = -1;
  if (rd[1] < -1e-5) {
    tFloor = -ro[1] / rd[1];
    if (tFloor <= EPS) tFloor = -1;
  }

  if (hit && (tFloor < 0 || tMin < tFloor)) {
    const p: V3 = [ro[0] + rd[0] * tMin, ro[1] + rd[1] * tMin, ro[2] + rd[2] * tMin];
    const n: V3 = [(p[0] - hit.c[0]) / hit.r, (p[1] - hit.c[1]) / hit.r, (p[2] - hit.c[2]) / hit.r];
    const cosi = Math.max(0, -dot(rd, n));
    const r = reflect(rd, n);
    const pr: V3 = [p[0] + n[0] * EPS * 10, p[1] + n[1] * EPS * 10, p[2] + n[2] * EPS * 10];
    const refl = depth < 4 ? trace(env, pr, r, depth + 1) : [...envSample(env, r), 1];

    if (hit.kind === "chrome") {
      const f = 0.86 + 0.14 * Math.pow(1 - cosi, 5);
      return [refl[0] * f * 0.97, refl[1] * f * 0.98, refl[2] * f, 1];
    }

    // Glass: Fresnel mix of reflection and two-surface refraction.
    const F = 0.04 + 0.96 * Math.pow(1 - cosi, 5);
    const eta = 1 / 1.5;
    const k = 1 - eta * eta * (1 - cosi * cosi);
    let refr: number[] = refl;
    if (k > 0 && depth < 4) {
      const dIn = norm([
        eta * rd[0] + (eta * cosi - Math.sqrt(k)) * n[0],
        eta * rd[1] + (eta * cosi - Math.sqrt(k)) * n[1],
        eta * rd[2] + (eta * cosi - Math.sqrt(k)) * n[2],
      ]);
      const pi: V3 = [p[0] - n[0] * EPS * 10, p[1] - n[1] * EPS * 10, p[2] - n[2] * EPS * 10];
      const ox = pi[0] - hit.c[0];
      const oy = pi[1] - hit.c[1];
      const oz = pi[2] - hit.c[2];
      const b = ox * dIn[0] + oy * dIn[1] + oz * dIn[2];
      const c = ox * ox + oy * oy + oz * oz - hit.r * hit.r;
      const t = -b + Math.sqrt(Math.max(0, b * b - c));
      const pe: V3 = [pi[0] + dIn[0] * t, pi[1] + dIn[1] * t, pi[2] + dIn[2] * t];
      const ne: V3 = [(pe[0] - hit.c[0]) / hit.r, (pe[1] - hit.c[1]) / hit.r, (pe[2] - hit.c[2]) / hit.r];
      const c2 = Math.max(0, dot(dIn, ne));
      const eta2 = 1.5;
      const k2 = 1 - eta2 * eta2 * (1 - c2 * c2);
      const dOut: V3 =
        k2 > 0
          ? norm([
              eta2 * dIn[0] + (eta2 * c2 - Math.sqrt(k2)) * -ne[0],
              eta2 * dIn[1] + (eta2 * c2 - Math.sqrt(k2)) * -ne[1],
              eta2 * dIn[2] + (eta2 * c2 - Math.sqrt(k2)) * -ne[2],
            ])
          : dIn;
      const po: V3 = [pe[0] + ne[0] * EPS * 10, pe[1] + ne[1] * EPS * 10, pe[2] + ne[2] * EPS * 10];
      refr = trace(env, po, dOut, depth + 1);
      if (refr[3] < 1) {
        const e = envSample(env, dOut);
        refr = [refr[0] * refr[3] + e[0] * (1 - refr[3]), refr[1] * refr[3] + e[1] * (1 - refr[3]), refr[2] * refr[3] + e[2] * (1 - refr[3]), 1];
      }
    }
    return [
      F * refl[0] + (1 - F) * refr[0] * 0.96,
      F * refl[1] + (1 - F) * refr[1] * 0.98,
      F * refl[2] + (1 - F) * refr[2],
      1,
    ];
  }

  if (tFloor > 0) {
    const p: V3 = [ro[0] + rd[0] * tFloor, 0, ro[2] + rd[2] * tFloor];
    // Elliptical pool: fades sooner towards the back and sides so the floor never shows a hard horizon line.
    const dz = p[2] - FLOOR_CENTER[1];
    const dist = Math.hypot((p[0] - FLOOR_CENTER[0]) * 1.35, dz * (dz < 0 ? 1.1 : 0.9));
    // Also fade by viewing angle: towards the horizon the floor melts into the page (no seam line).
    const alpha = (1 - smooth(FLOOR_FULL, FLOOR_END, dist)) * (depth === 0 ? smooth(0.0, 0.2, -rd[1]) : 1);
    if (alpha <= 0.001) {
      return depth === 0 ? [0, 0, 0, 0] : [...envSample(env, rd), 1];
    }
    // contact shadows / ambient occlusion from the spheres
    let occ = 1;
    for (const s of SPHERES) {
      const vx = p[0] - s.c[0];
      const vy = p[1] - s.c[1];
      const vz = p[2] - s.c[2];
      const q = Math.min(1, (s.r * s.r) / (vx * vx + vy * vy + vz * vz));
      occ *= 1 - q * q * 0.92;
    }
    const n: V3 = [0, 1, 0];
    const cosi = Math.max(0, -rd[1]);
    const F = 0.6 * (0.04 + 0.3 * Math.pow(1 - cosi, 5));
    const r: V3 = [rd[0], -rd[1], rd[2]];
    let refl = depth < 3 ? trace(env, [p[0], EPS * 10, p[2]], r, depth + 1) : [...envSample(env, r), 1];
    if (refl[3] < 1) {
      const e = envSample(env, r);
      refl = [refl[0] + e[0] * 0.4 * (1 - refl[3]), refl[1] + e[1] * 0.4 * (1 - refl[3]), refl[2] + e[2] * 0.4 * (1 - refl[3]), 1];
    }
    const amb = 0.03;
    const col: V3 = [
      (0.006 + env.avg[0] * amb) * occ + refl[0] * F * (0.4 + 0.6 * occ),
      (0.006 + env.avg[1] * amb) * occ + refl[1] * F * (0.4 + 0.6 * occ),
      (0.008 + env.avg[2] * amb) * occ + refl[2] * F * (0.4 + 0.6 * occ),
    ];
    void n;
    if (depth === 0) return [col[0], col[1], col[2], alpha];
    const e = envSample(env, rd);
    return [col[0] * alpha + e[0] * (1 - alpha), col[1] * alpha + e[1] * (1 - alpha), col[2] * alpha + e[2] * (1 - alpha), 1];
  }

  return depth === 0 ? [0, 0, 0, 0] : [...envSample(env, rd), 1];
}

/**
 * Renders the probe scene into `img` (RGBA, non-premultiplied). Yields to the browser between row chunks;
 * returns false if `isCancelled()` became true.
 */
export interface ProbeRenderOptions {
  /** Supersampling grid per axis (2 = 4 rays per pixel) for clean sphere edges. */
  ss?: number;
  /** Fade the alpha towards the left, right and bottom borders so the image has no hard edge. */
  edgeFade?: boolean;
}

export async function renderProbeScene(
  env: ProbeEnv,
  img: { width: number; height: number; data: Uint8ClampedArray },
  isCancelled: () => boolean,
  opts: ProbeRenderOptions = {}
): Promise<boolean> {
  const { width: w, height: h, data } = img;
  const ss = Math.max(1, Math.floor(opts.ss ?? 1));
  const cam: V3 = [0.1, 1.2, 6.1];
  const target: V3 = [0.2, 0.66, 0.2];
  const f = norm([target[0] - cam[0], target[1] - cam[1], target[2] - cam[2]]);
  const right = norm([f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]); // f x up
  const up: V3 = [
    right[1] * f[2] - right[2] * f[1],
    right[2] * f[0] - right[0] * f[2],
    right[0] * f[1] - right[1] * f[0],
  ];
  const tanH = Math.tan((30 * Math.PI) / 360);
  const aspect = w / h;
  let last = performance.now();
  const n = ss * ss;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Average tone-mapped, alpha-weighted samples (premultiplied), then un-premultiply.
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < ss; sy++) {
        const ny = (1 - (2 * (y + (sy + 0.5) / ss)) / h) * tanH;
        for (let sx = 0; sx < ss; sx++) {
          const nx = ((2 * (x + (sx + 0.5) / ss)) / w - 1) * tanH * aspect;
          const rd = norm([f[0] + right[0] * nx + up[0] * ny, f[1] + right[1] * nx + up[1] * ny, f[2] + right[2] * nx + up[2] * ny]);
          const c = trace(env, cam, rd, 0);
          const ca = Math.max(0, Math.min(1, c[3]));
          r += aces(c[0]) * ca;
          g += aces(c[1]) * ca;
          b += aces(c[2]) * ca;
          a += ca;
        }
      }
      let alpha = a / n;
      if (opts.edgeFade) {
        const u = (x + 0.5) / w;
        const v = (y + 0.5) / h;
        alpha *= smooth(0, 0.07, u) * smooth(0, 0.07, 1 - u) * smooth(0, 0.16, 1 - v);
      }
      const o = (y * w + x) * 4;
      const inv = a > 0 ? 1 / a : 0;
      data[o] = Math.round(r * inv * 255);
      data[o + 1] = Math.round(g * inv * 255);
      data[o + 2] = Math.round(b * inv * 255);
      data[o + 3] = Math.round(alpha * 255);
    }
    if (performance.now() - last > 14) {
      await new Promise((r) => setTimeout(r, 0));
      if (isCancelled()) return false;
      last = performance.now();
    }
  }
  return true;
}
