import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";

export const metadata: Metadata = {
  title: "CC0 1.0 Public Domain License",
  description: "CC0 1.0 license terms for hdri.codelove.in.",
  alternates: { canonical: "/license/" },
};

export default function LicensePage() {
  return (
    <SimplePage
      eyebrow="Public Domain"
      title="CC0 1.0 Universal License"
      intro="Every HDRI sky, studio lighting preset, and custom rig generated on hdri.codelove.in is dedicated to the Public Domain under CC0 1.0."
      sections={[
        {
          heading: "Commercial & Client Work Allowed",
          body: "No attribution, link-back, or royalty payment is required. Use freely across Unity, Unreal Engine, Blender, Maya, Cinema4D, and Three.js productions.",
        },
      ]}
    />
  );
}
