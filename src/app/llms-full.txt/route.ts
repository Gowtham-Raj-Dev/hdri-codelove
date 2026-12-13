import { HDRI_CATEGORIES } from "@/lib/hdri/catalog";
import { LANDINGS } from "@/lib/landings";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const total = HDRI_CATEGORIES.reduce((a, c) => a + c.count, 0);
  const lines = [
    `# ${SITE.name} (${SITE.domain}) — Full AI Reference`,
    "",
    `> ${SITE.description} True 32-bit Radiance RGBE (.hdr), 16-bit/8-bit tone-mapped PNG (up to 4K), and 6-face Cubemap PNG ZIP exports generated 100% in the browser under CC0.`,
    "",
    `Overview: ${SITE.url}/llms.txt · Sitemap: ${SITE.url}/sitemap.xml`,
    "",
    "## Pages & Tools",
    `- ${SITE.url}/ — ${total}+ CC0 HDRI Skies & Studio Rigs`,
    `- ${SITE.url}/studio/ — Custom HDRI Light Composer`,
    `- ${SITE.url}/developers/ — Blender, Three.js, Unreal Engine 5 & Unity Integration Guide`,
    "",
    "## Categories",
    ...HDRI_CATEGORIES.map((c) => `- [${c.label}](${SITE.url}/category/${c.slug}/) (${c.count} maps): ${c.description}`),
    "",
    "## Guides & FAQs",
    ...LANDINGS.flatMap((l) => [
      `### ${l.title} (${SITE.url}/${l.slug}/)`,
      l.description,
      ...l.faq.map((f) => `- Q: ${f.q} A: ${f.a}`),
      "",
    ]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
