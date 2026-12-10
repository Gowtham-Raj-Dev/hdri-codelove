import type { HdriCategorySlug } from "./hdri/types";

export interface HdriLanding {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  badge: string;
  categoryFilter?: HdriCategorySlug;
  faq: { q: string; a: string }[];
}

export const LANDINGS: HdriLanding[] = [
  {
    slug: "blender-hdri-skies",
    title: "Free CC0 HDRI Skies for Blender & Cycles",
    metaTitle: "640+ Free Blender HDRI Skies (.HDR & 4K PNG)",
    description: "Download true 32-bit Radiance .HDR files generated in your browser for Blender Cycles & EEVEE World Shaders with crisp high-EV sun discs and studio softboxes.",
    badge: "Blender Cycles · .HDR Export",
    categoryFilter: "clear-sky",
    faq: [
      { q: "How do I load downloaded .HDR files into Blender?", a: "In Blender Shader Editor, switch mode to World, add an Environment Texture node, click Open, select the downloaded .hdr file, and plug Color into Background." },
      { q: "Are these genuine 32-bit Radiance files?", a: "Yes. Every .hdr download is encoded using standard 32-bit RGBE radiance scanlines so bright sun discs & softbox highlights exceed 1.0 radiance cleanly." },
    ],
  },
  {
    slug: "threejs-environment-maps",
    title: "Three.js & WebGL PMREM Environment Maps",
    metaTitle: "Free Three.js HDRI & Cubemap ZIP Generator",
    description: "Preview equirectangular HDRIs on WebGL PMREM light probes and export .HDR or 6-face Cubemap PNG ZIPs ready for Three.js, Babylon.js, and PlayCanvas.",
    badge: "WebGL · PMREM Ready",
    categoryFilter: "studio-softbox",
    faq: [
      { q: "Which format works fastest in Three.js?", a: "Use RGBELoader with the .hdr export for true floating-point reflections, or extract the 6-face Cubemap ZIP for ultra-fast CubeTexture loading." },
      { q: "Can I test my own .GLB model under these HDRIs?", a: "Yes. Use the Upload .GLB button directly inside the 3D Light Probe viewport to inspect reflections and lighting on your own mesh." },
    ],
  },
  {
    slug: "studio-lighting-hdri-pack",
    title: "Free Product & Portrait Studio Softbox HDRIs",
    metaTitle: "80+ Free Studio Softbox & Ring Light HDRIs",
    description: "Download studio softbox, rim strip, automotive light bay, and ring beauty dish HDRI maps — or design custom light rigs in the HDRI Composer.",
    badge: "Studio Rigs · Key & Rim",
    categoryFilter: "studio-softbox",
    faq: [
      { q: "Can I customize softbox positions?", a: "Yes! Open /studio/ Light Composer to place and tweak custom softboxes, rim tubes, ring lights, and sun height, then export your own .HDR." },
    ],
  },
];

export const LANDING_MAP = new Map<string, HdriLanding>(LANDINGS.map((l) => [l.slug, l]));
