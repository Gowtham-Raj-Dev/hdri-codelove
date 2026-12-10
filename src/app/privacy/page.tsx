import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy practices for hdri.codelove.in.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <SimplePage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="HDRI Studio (hdri.codelove.in) synthesizes HDRIs and previews 3D .GLB files locally inside your browser without uploading files to external servers."
      sections={[
        {
          heading: "Client-Side 3D & HDRI Synthesis",
          body: "Custom softbox rigs, .GLB model uploads, .HDR encoding, and cubemap ZIP generation happen 100% locally in WebGL and browser memory.",
        },
        {
          heading: "Advertising & Analytics",
          body: "We may display privacy-compliant advertisements (such as Google AdSense) to fund free CC0 tooling. Ad partners may set standard cookies per their privacy disclosures.",
        },
      ]}
    />
  );
}
