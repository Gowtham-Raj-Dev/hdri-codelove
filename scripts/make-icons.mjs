#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");

// Precision optical chrome sky probe + golden horizon flare mark
const mark = `
  <defs>
    <radialGradient id="skySphere" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="28%" stop-color="#fbbf24"/>
      <stop offset="68%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </radialGradient>
  </defs>
  <circle cx="32" cy="32" r="22" fill="none" stroke="#3f3f46" stroke-width="2"/>
  <circle cx="32" cy="32" r="16" fill="url(#skySphere)" stroke="#fafafa" stroke-width="1.5"/>
  <path d="M16 34 Q32 28 48 34" fill="none" stroke="#09090b" stroke-width="1.5" opacity="0.45"/>
  <circle cx="26" cy="24" r="3.5" fill="#ffffff" opacity="0.9"/>
`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#09090b" />
  ${mark}
</svg>`;

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#09090b" />
  <g transform="translate(8 8) scale(0.75)">${mark}</g>
</svg>`;

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="76%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.32"/>
      <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g transform="translate(76 74)">
    <rect width="72" height="72" rx="16" fill="#18181b" stroke="#27272a" stroke-width="2"/>
    <g transform="translate(4 4)">${mark}</g>
    <text x="96" y="48" font-family="Segoe UI, Arial, sans-serif" font-size="36" font-weight="800" fill="#fafafa">HDRI Studio</text>
  </g>
  <text x="1124" y="120" text-anchor="end" font-family="Consolas, monospace" font-size="22" font-weight="700" fill="#f59e0b">hdri.codelove.in</text>
  <text x="76" y="264" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="800" fill="#fafafa" letter-spacing="-1.5">640+ Free CC0 HDRI Skies</text>
  <text x="76" y="338" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="800" fill="#38bdf8" letter-spacing="-1.5">&amp; 3D Lighting Lab</text>
  <text x="76" y="406" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#a1a1aa">Real Radiance .HDR Export · 4K PNG · 6-Face Cubemap ZIP · Blender &amp; Three.js Ready</text>
  <g transform="translate(76 474)">
    <rect width="268" height="62" rx="31" fill="#f59e0b"/>
    <text x="134" y="39" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#09090b">32-Bit .HDR Download</text>
    <rect x="290" width="276" height="62" rx="31" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <text x="428" y="39" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#fafafa">Live WebGL Probes</text>
    <rect x="588" width="276" height="62" rx="31" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <text x="726" y="39" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="21" font-weight="700" fill="#fafafa">Custom Light Rig</text>
  </g>
</svg>`;

function ico(pngs) {
  const head = Buffer.alloc(6 + pngs.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(size >= 256 ? 0 : size, o);
    head.writeUInt8(size >= 256 ? 0 : size, o + 1);
    head.writeUInt8(0, o + 2);
    head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(buf.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

fs.mkdirSync(path.join(PUB, "icons"), { recursive: true });
fs.writeFileSync(path.join(PUB, "icon.svg"), iconSvg);
fs.writeFileSync(path.join(PUB, "favicon.ico"), ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await png(iconSvg, size) })))));
fs.writeFileSync(path.join(PUB, "apple-icon.png"), await png(maskableSvg, 180));
fs.writeFileSync(path.join(PUB, "icons", "icon-192.png"), await png(iconSvg, 192));
fs.writeFileSync(path.join(PUB, "icons", "icon-512.png"), await png(iconSvg, 512));
fs.writeFileSync(path.join(PUB, "icons", "icon-maskable-512.png"), await png(maskableSvg, 512));
fs.writeFileSync(path.join(PUB, "og-image.png"), await sharp(Buffer.from(ogSvg)).png({ compressionLevel: 9 }).toBuffer());
console.log("Generated hdri-codelove branding icons & OG image");
