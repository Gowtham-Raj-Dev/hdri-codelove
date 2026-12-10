const IS_PROD = process.env.NODE_ENV === "production";

export const SITE = {
  name: "HDRI Studio",
  shortName: "HDRI Studio",
  domain: "hdri.codelove.in",
  tagline: "640+ Free CC0 3D HDRI Skies, Studio Lighting Rigs & .HDR Generator",
  description:
    "Browse 640+ free CC0 3D HDRI environments, studio softbox rigs, and atmospheric skies. Preview live on Chrome/Glass probes or custom .GLB models and export 32-bit .HDR, 4K PNG, and Cubemap ZIPs.",
  url: IS_PROD ? "https://hdri.codelove.in" : "http://localhost:3000",
  creator: "Gowtham",
  creatorUrl: "https://gowtham.codelove.in",
  brand: "CodeLove",
  brandUrl: "https://codelove.in",
  email: "gowtham@codelove.in",
} as const;

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "HDRI Studio by CodeLove: 640+ Free CC0 3D HDRI Skies & Custom Studio Light Rig",
} as const;

export const GA_ID: string = "G-TWTN1LVP4L";

export const NAV_LINKS = [
  { label: "HDRI Skies", href: "/" },
  { label: "Light Composer", href: "/studio/" },
  { label: "Blender & Three.js", href: "/blender-hdri-skies/" },
  { label: "Developers", href: "/developers/" },
] as const;

export const SISTER_TOOLS = [
  { name: "PBR Textures", href: "https://pbr-textures.codelove.in" },
  { name: "Free 3D Models", href: "https://models.codelove.in" },
  { name: "Vector Icons", href: "https://icons.codelove.in" },
] as const;

export const NETWORK_LINKS: readonly { label: string; href: string; title?: string }[] = [
  { label: "CodeLove", href: "https://codelove.in", title: "CodeLove — Main Hub" },
  { label: "Gowtham", href: "https://gowtham.codelove.in", title: "Gowtham — Developer portfolio" },
  { label: "Vector Icons", href: "https://icons.codelove.in", title: "3,212+ free SVG icons & CSS loaders" },
  { label: "PBR Textures", href: "https://pbr-textures.codelove.in", title: "1,080+ seamless CC0 PBR textures" },
  { label: "Free 3D Models", href: "https://models.codelove.in", title: "Free 3D model library" },
  { label: "Audio to Text", href: "https://audiototext.codelove.in", title: "Free audio and video to text with timestamps" },
  { label: "Audio Translator", href: "https://audiotranslator.codelove.in", title: "Translate any audio or video to English" },
  { label: "Noise Remover", href: "https://noiseremover.codelove.in", title: "Free AI noise remover" },
  { label: "Video Cut", href: "https://videocut.codelove.in", title: "Free video cutter" },
  { label: "Toolkit Online Tools", href: "https://toolkit.codelove.in", title: "Free online converters" },
  { label: "Webly SEO Tools", href: "https://webly.codelove.in", title: "Free website tools" },
  { label: "Free 3D Games", href: "https://games.codelove.in", title: "Free 3D games in browser" },
];
