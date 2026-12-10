"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
        <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-zinc-300 hover:text-amber-400">
          <ArrowLeft className="h-3.5 w-3.5" />
          All HDRI Environments
        </Link>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <Link href={`/category/${spec.category}/`} className="rounded-md bg-zinc-900 px-2 py-0.5 text-amber-400 hover:underline">
            {spec.categoryLabel}
          </Link>
          <span>/</span>
          <span className="text-zinc-200">{spec.slug}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HdriViewport3D spec={spec} />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-400">
              {spec.categoryLabel} · CC0 1.0
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-zinc-50 sm:text-3xl">{spec.name}</h1>

            <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-center">
              <div>
                <dt className="font-mono text-[10px] text-zinc-500">Kelvin</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-sky-400">{spec.kelvin}K</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-zinc-500">Range</dt>
                <dd className="mt-0.5 font-mono text-sm font-bold text-amber-400">{spec.evRange} EV</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-zinc-500">Contrast</dt>
                <dd className="mt-0.5 text-xs font-bold text-zinc-200">{spec.contrastLabel}</dd>
              </div>
            </dl>

            <div className="mt-4">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Equirectangular 2:1 Projection
              </span>
              <div className="mt-1.5 h-28 overflow-hidden rounded-xl border border-zinc-800 bg-black">
                {unwrapSrc && <img src={unwrapSrc} alt={`${spec.name} 2:1 unwrap`} className="h-full w-full object-cover" />}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void downloadHdr(1024, 512)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-3 py-2.5 text-xs font-bold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy === "hdr-1024" ? "Encoding..." : "1K .HDR (RGBE)"}
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void downloadHdr(2048, 1024)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-3 py-2.5 text-xs font-bold text-amber-300 hover:bg-amber-400/25 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy === "hdr-2048" ? "Encoding..." : "2K .HDR (RGBE)"}
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void downloadPng(4096, 2048)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-100 hover:border-zinc-500 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy === "png-4096" ? "Rendering..." : "4K Equi .PNG"}
              </button>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void downloadZip()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-100 hover:border-sky-400 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {busy === "zip" ? "Zipping..." : "6-Face Cubemap ZIP"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
            <div className="flex items-center justify-between pb-2.5">
              <div className="flex gap-1 rounded-lg bg-zinc-950 p-1">
                <button
                  type="button"
                  onClick={() => setTab("three")}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${tab === "three" ? "bg-zinc-800 text-amber-300" : "text-zinc-400"}`}
                >
                  Three.js
                </button>
                <button
                  type="button"
                  onClick={() => setTab("blender")}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${tab === "blender" ? "bg-zinc-800 text-amber-300" : "text-zinc-400"}`}
                >
                  Blender Python
                </button>
              </div>
              <button
                type="button"
                onClick={doCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:text-amber-300"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="max-h-36 overflow-auto rounded-xl bg-black p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
              {activeCode}
            </pre>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12 border-t border-zinc-800 pt-8">
          <h2 className="text-lg font-extrabold text-zinc-100">Similar {spec.categoryLabel}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {related.map((r) => (
              <HdriCard key={r.slug} spec={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
