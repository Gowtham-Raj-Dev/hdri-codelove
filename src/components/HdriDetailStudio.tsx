"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import {
  encodeRadianceHdr,
  exportCubemapZip,
  renderEquirectangularFloat,
  renderToneMappedCanvas,
} from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";
import { HdriViewport3D } from "./HdriViewport3D";
import { HdriCard } from "./HdriCard";

function downloadBlob(data: BlobPart, name: string, mime: string) {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function HdriDetailStudio({ spec, related }: { spec: HdriSpec; related: HdriSpec[] }) {
  const [unwrapSrc, setUnwrapSrc] = useState<string>("");
  const [tab, setTab] = useState<"three" | "blender">("three");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    const floats = renderEquirectangularFloat(spec, 512, 256);
    const canvas = renderToneMappedCanvas(floats, 512, 256, 0);
    setUnwrapSrc(canvas.toDataURL("image/jpeg", 0.92));
  }, [spec]);

  const threeSnippet = `import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
new RGBELoader().load("/${spec.slug}-2048x1024.hdr", (tex) => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = tex;
  scene.background = tex;
});`;

  const blenderSnippet = `# Blender Python API (World Environment)
import bpy
world = bpy.context.scene.world
world.use_nodes = True
env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load("//${spec.slug}-2048x1024.hdr")
world.node_tree.links.new(env.outputs["Color"], world.node_tree.nodes["Background"].inputs["Color"])`;

  const activeCode = tab === "three" ? threeSnippet : blenderSnippet;

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const downloadHdr = async (w: number, h: number) => {
    setBusy(`hdr-${w}`);
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, w, h);
    const bytes = encodeRadianceHdr(floats, w, h);
    downloadBlob(bytes as unknown as BlobPart, `${spec.slug}-${w}x${h}.hdr`, "application/octet-stream");
    setBusy(null);
  };

  const downloadPng = async (w: number, h: number) => {
    setBusy(`png-${w}`);
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, w, h);
    const canvas = renderToneMappedCanvas(floats, w, h, 0);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `${spec.slug}-${w}x${h}.png`, "image/png");
      setBusy(null);
    }, "image/png");
  };

  const downloadZip = async () => {
    setBusy("zip");
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, 1024, 512);
    const zip = await exportCubemapZip(floats, 1024, 512, 512, 0, spec);
    downloadBlob(zip as unknown as BlobPart, `${spec.slug}-cubemap.zip`, "application/zip");
    setBusy(null);
  };

  const ghost =
    "inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong px-3 py-2.5 text-xs font-semibold text-fg transition hover:bg-white/[0.06] disabled:opacity-50";

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-subtle">
        <Link href="/" className="hover:text-fg">
          All HDRI Environments
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/category/${spec.category}/`} className="hover:text-fg">
          {spec.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-muted">{spec.name}</span>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-7 lg:self-start">
          <HdriViewport3D spec={spec} />
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{spec.categoryLabel} · CC0 1.0</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{spec.name}</h1>

            <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
              <div className="bg-bg/90 px-3 py-3">
                <dt className="text-[11px] text-subtle">Kelvin</dt>
                <dd className="mt-0.5 font-heading text-lg font-semibold tabular-nums">{spec.kelvin}K</dd>
              </div>
              <div className="bg-bg/90 px-3 py-3">
                <dt className="text-[11px] text-subtle">Range</dt>
                <dd className="mt-0.5 font-heading text-lg font-semibold tabular-nums">{spec.evRange} EV</dd>
              </div>
              <div className="bg-bg/90 px-3 py-3">
                <dt className="text-[11px] text-subtle">Contrast</dt>
                <dd className="mt-1 text-xs font-semibold leading-tight">{spec.contrastLabel}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <span className="text-[11px] font-medium text-subtle">Equirectangular 2:1 projection</span>
              <div className="mt-1.5 aspect-[2/1] overflow-hidden rounded-xl border border-line bg-elevated">
                {unwrapSrc && <img src={unwrapSrc} alt={`${spec.name} 2:1 unwrap`} className="h-full w-full object-cover" />}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void downloadHdr(1024, 512)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-fg px-3 py-2.5 text-xs font-semibold text-bg transition hover:bg-white disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy === "hdr-1024" ? "Encoding..." : "1K .HDR (RGBE)"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => void downloadHdr(2048, 1024)} className={ghost}>
                <Download className="h-3.5 w-3.5" />
                {busy === "hdr-2048" ? "Encoding..." : "2K .HDR (RGBE)"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => void downloadPng(4096, 2048)} className={ghost}>
                <Download className="h-3.5 w-3.5" />
                {busy === "png-4096" ? "Rendering..." : "4K Equi .PNG"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => void downloadZip()} className={ghost}>
                <Download className="h-3.5 w-3.5" />
                {busy === "zip" ? "Zipping..." : "6-Face Cubemap ZIP"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface/70 p-4">
            <div className="flex items-center justify-between pb-3">
              <div className="flex gap-1 rounded-full border border-line bg-bg/70 p-1">
                <button
                  type="button"
                  onClick={() => setTab("three")}
                  aria-pressed={tab === "three"}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${tab === "three" ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
                >
                  Three.js
                </button>
                <button
                  type="button"
                  onClick={() => setTab("blender")}
                  aria-pressed={tab === "blender"}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${tab === "blender" ? "bg-fg text-bg" : "text-muted hover:text-fg"}`}
                >
                  Blender Python
                </button>
              </div>
              <button
                type="button"
                onClick={doCopy}
                className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold text-muted hover:text-fg"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="max-h-40 overflow-auto rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-muted">
              {activeCode}
            </pre>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-20 sm:pt-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">More like this</p>
              <h2 className="text-3xl font-semibold tracking-tight">Similar {spec.categoryLabel}</h2>
            </div>
            <Link href={`/category/${spec.category}/`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-fg">
              All {spec.categoryLabel} →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {related.map((r) => (
              <HdriCard key={r.slug} spec={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}