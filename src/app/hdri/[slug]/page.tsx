import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HdriDetailStudio } from "@/components/HdriDetailStudio";
import { JsonLd } from "@/components/JsonLd";
import { getHdriBySlug, HDRI_CATALOG, HDRI_MIXED } from "@/lib/hdri/catalog";
import { hdriJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return HDRI_CATALOG.map((h) => ({ slug: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const spec = getHdriBySlug(slug);
  if (!spec) return {};
  return {
    title: `${spec.name} — Free CC0 32-Bit HDRI (${spec.kelvin}K, ${spec.evRange} EV)`,
    description: `Download ${spec.name} (${spec.categoryLabel}) as 32-bit Radiance .HDR, 4K Equirectangular PNG, or 6-face Cubemap ZIP. Live WebGL preview for Blender & Three.js.`,
    alternates: { canonical: `/hdri/${spec.slug}/` },
  };
}

export default async function HdriDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const spec = getHdriBySlug(slug);
  if (!spec) notFound();

  // Mixed order: neighbours are different rigs and moods, not eight takes of the same rig.
  const related = HDRI_MIXED.filter((h) => h.category === spec.category && h.slug !== spec.slug).slice(0, 8);

  return (
    <>
      <JsonLd
        data={hdriJsonLd({
          name: spec.name,
          description: `${spec.name} free CC0 3D HDRI environment (${spec.kelvin}K, ${spec.evRange} EV)`,
          url: `${SITE.url}/hdri/${spec.slug}/`,
          category: spec.categoryLabel,
        })}
      />
      <HdriDetailStudio spec={spec} related={related} />
    </>
  );
}
