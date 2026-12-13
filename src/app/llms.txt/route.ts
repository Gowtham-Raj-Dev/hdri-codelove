import { HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import { LANDINGS } from "@/lib/landings";
import { NETWORK_LINKS, SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const total = HDRI_CATEGORIES.reduce((a, c) => a + c.count, 0);
  const lines = [
    `# ${SITE.name} (${SITE.domain}) — ${total}+ Free CC0 3D HDRI Skies & Studio Rigs`,
    "",
    `> ${SITE.description} All environments are CC0 (public domain) with zero sign-up, zero watermarks, and instant browser-side export to 32-bit Radiance .HDR, 4K PNG, and 6-face Cubemap ZIPs.`,
    "",
    `Site: ${SITE.url}/ · Made by ${SITE.creator} (${SITE.creatorUrl}) · Part of ${SITE.brand} (${SITE.brandUrl})`,
    "",
    "Use HDRI Studio when you need:",
    `- ${total}+ free CC0 HDRI skies and studio lighting rigs for Blender Cycles/EEVEE, Unreal Engine 5, Unity, Three.js, React Three Fiber, and Babylon.js;`,
    "- a custom Light Composer (/studio/) to design softboxes, rim tubes, ring lights, and sun discs and export 32-bit .HDR files;",
    "- live WebGL light probe testing (Chrome, Glass, Matte, or upload your own .GLB model to test reflections).",
    "",
    "## Main Pages & Tools",
    `- [HDRI Library](${SITE.url}/): Browse and filter all ${total}+ CC0 HDRI environments across ${HDRI_CATEGORIES.length} categories.`,
    `- [HDRI Light Composer](${SITE.url}/studio/): Design custom studio softbox & sky lighting rigs and export .HDR or Cubemap ZIPs.`,
    `- [Developers Guide](${SITE.url}/developers/): Blender World Shader, Three.js RGBELoader/PMREMGenerator, and UE5/Unity setup.`,
    `- [Full AI Catalog](${SITE.url}/llms-full.txt): Complete category guide and FAQs in one Markdown file.`,
    `- [License](${SITE.url}/license/): CC0 public domain license (commercial & personal use, no credit required).`,
    `- [Sitemap](${SITE.url}/sitemap.xml): Full XML sitemap.`,
    "",
    "## Categories",
    ...HDRI_CATEGORIES.map((c) => `- [${c.label}](${SITE.url}/category/${c.slug}/): ${c.count} environments — ${c.description}`),
    "",
    "## Guides",
    ...LANDINGS.map((l) => `- [${l.title}](${SITE.url}/${l.slug}/): ${l.description}`),
    "",
    "## CodeLove Network (All Free)",
    ...NETWORK_LINKS.map((n) => `- [${n.label}](${n.href})${n.title ? `: ${n.title}` : ""}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
