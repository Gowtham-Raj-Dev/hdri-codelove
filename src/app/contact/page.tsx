import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: "Contact CodeLove / HDRI Studio support.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <SimplePage
      eyebrow="Support"
      title="Contact HDRI Studio"
      intro="Questions, feature ideas, or custom HDRI pipeline requests?"
      sections={[
        {
          heading: "Email",
          body: `Send inquiries directly to ${SITE.email}.`,
        },
        {
          heading: "CodeLove 3D Suite",
          body: "Visit our companion sites: pbr-textures.codelove.in, models.codelove.in, and icons.codelove.in.",
        },
      ]}
    />
  );
}
