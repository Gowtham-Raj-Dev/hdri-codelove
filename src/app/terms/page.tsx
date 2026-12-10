import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for HDRI Studio (hdri.codelove.in).",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <SimplePage
      eyebrow="Legal"
      title="Terms of Use"
      intro="All HDRI environments, studio presets, and exported maps from hdri.codelove.in are free to use without restrictions."
      sections={[
        {
          heading: "Usage Rights",
          body: "You may embed, bake, modify, and redistribute generated .HDR, PNG, and cubemap textures in unlimited commercial games, VFX films, archviz renders, and SaaS applications.",
        },
        {
          heading: "No Warranty",
          body: "Downloads and WebGL previews are provided as-is without express or implied warranties.",
        },
      ]}
    />
  );
}
