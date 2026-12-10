#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUB = path.join(ROOT, "public");

// Sharp high-contrast 3D chrome sky-horizon light probe mark (reads cleanly at 16x16)
const mark = `
  <defs>
    <clipPath id="probeClip">
      <circle cx="32" cy="32" r="22"/>
    </clipPath>
    <linearGradient id="skyTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0284c7"/>
      <stop offset="65%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <linearGradient id="groundBot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="28%" stop-color="#27272a"/>
      <stop offset="100%" stop-color="#09090b"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="18" fill="#09090b" stroke="#f59e0b" stroke-width="3"/>
  <g clip-path="url(#probeClip)">
    <rect x="10" y="10" width="44" height="23" fill="url(#skyTop)"/>
    <rect x="10" y="33" width="44" height="21" fill="url(#groundBot)"/>
    <circle cx="24" cy="22" r="5.5" fill="#ffffff"/>
    <ellipse cx="41" cy="21" rx="7" ry="3.5" fill="#ffffff" opacity="0.88" transform="rotate(-18 41 21)"/>
  </g>
  <circle cx="32" cy="32" r="22" fill="none" stroke="#ffffff" stroke-width="2.4" opacity="0.9"/>
`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${mark}</svg>`;

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#09090b"/>
  <g transform="translate(8 8) scale(0.75)">${mark}</g>
</svg>`;

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#09090b"/>
  <g transform="translate(76 74)">
    <g transform="scale(1.15)">${mark}</g>
    <text x="98" y="50" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800" fill="#fafafa">HDRI Studio</text>
  </g>
  <text x="1124" y="122" text-anchor="end" font-family="Consolas, monospace" font-size="22" font-weight="700" fill="#f59e0b">hdri.codelove.in</text>
  <text x="76" y="274" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="800" fill="#fafafa" letter-spacing="-1.5">640+ Free CC0 HDRI Skies</text>
  <text x="76" y="346" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="800" fill="#38bdf8" letter-spacing="-1.5">&amp; 32-Bit Optical Light Lab</text>
  <text x="76" y="414" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#a1a1aa">Panoramic Cinema Stage · Live .GLB Probe · .HDR / 4K PNG / Cubemap ZIP</text>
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
console.log("Updated sharp HDRI Studio favicons & OG");
