import type { Metadata } from "next";
import { CustomHdriBuilder } from "@/components/CustomHdriBuilder";

export const metadata: Metadata = {
  title: "Custom HDRI Light Rig Composer & .HDR Generator",
  description: "Design custom studio softbox, rim strip, beauty ring, and solar sky HDRIs interactively in WebGL and export true 32-bit Radiance .HDR files.",
  alternates: { canonical: "/studio/" },
};

export default function StudioPage() {
  return <CustomHdriBuilder />;
}
