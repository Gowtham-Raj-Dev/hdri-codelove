import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";

export const metadata: Metadata = {
  title: "Blender, Unreal Engine 5 & Three.js HDRI Guide",
  description: "How to load downloaded CC0 .HDR and 6-face Cubemap PNG files in Blender Cycles, UE5 Skylight, Unity, and Three.js.",
  alternates: { canonical: "/developers/" },
};

export default function DevelopersPage() {
  return (
    <SimplePage
      eyebrow="Documentation"
      title="Using HDRI Studio Environments in 3D Engines"
      intro="Every environment on hdri.codelove.in exports standard 32-bit Radiance RGBE (.hdr), 16-bit/8-bit tone-mapped PNG, and 6-face Cubemap ZIPs directly in your browser."
      sections={[
        {
          heading: "Blender Cycles & EEVEE",
          body: "Open Shading Workspace -> World -> Add Environment Texture node -> select your downloaded .hdr file -> connect Color to Background. Rotate mapping Z to align reflections.",
        },
        {
          heading: "Three.js & React Three Fiber",
          body: "Use RGBELoader with the .hdr file and pass it through THREE.PMREMGenerator.fromEquirectangular(tex) or use Drei <Environment files='...hdr' /> for photorealistic reflections.",
        },
        {
          heading: "Unreal Engine 5 & Unity",
          body: "Import the equirectangular .hdr into your Content Browser (automatically recognized as TextureCube), then assign it to your SkyLight cubemap slot.",
        },
      ]}
    />
  );
}
