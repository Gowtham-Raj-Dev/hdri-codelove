"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { renderEquirectangularFloat, renderToneMappedCanvas } from "@/lib/hdri/generator";
import type { HdriSpec, LightPanelSpec } from "@/lib/hdri/types";
import { CustomSelect } from "./CustomSelect";
import { HdriViewport3D } from "./HdriViewport3D";

const AMBIENT_BASE = {
  studio: { zenith: [0.05, 0.055, 0.07] as [number, number, number], horizon: [0.14, 0.145, 0.16] as [number, number, number], kelvin: 5400 },
  sunset: { zenith: [0.15, 0.2, 0.45] as [number, number, number], horizon: [1.05, 0.46, 0.2] as [number, number, number], kelvin: 3400 },
  daylight: { zenith: [0.18, 0.42, 0.9] as [number, number, number], horizon: [0.65, 0.82, 0.98] as [number, number, number], kelvin: 5800 },
  cyber: { zenith: [0.02, 0.03, 0.08] as [number, number, number], horizon: [0.08, 0.05, 0.14] as [number, number, number], kelvin: 7500 },
};

const LIGHT_COLORS: { value: string; label: string; rgb: [number, number, number] }[] = [
  { value: "day", label: "Daylight White (5600K)", rgb: [1, 0.98, 0.95] },
  { value: "warm", label: "Tungsten Amber (3200K)", rgb: [1, 0.72, 0.42] },
  { value: "cool", label: "Sky Ice Blue (7500K)", rgb: [0.68, 0.86, 1] },
  { value: "cyan", label: "Neon Cyan", rgb: [0.15, 0.92, 1] },
  { value: "magenta", label: "Neon Magenta", rgb: [1, 0.25, 0.78] },
];

export function CustomHdriBuilder() {
  const [ambient, setAmbient] = useState<keyof typeof AMBIENT_BASE>("studio");
  const [hasSun, setHasSun] = useState(false);
  const [sunU, setSunU] = useState(0.28);
  const [sunV, setSunV] = useState(0.32);
  const [lights, setLights] = useState<(LightPanelSpec & { id: number; colorKey: string })[]>([
    { id: 1, shape: "rect", u: 0.22, v: 0.3, width: 0.18, height: 0.24, color: [1, 0.98, 0.95], colorKey: "day", intensity: 10, softness: 0.45 },
    { id: 2, shape: "strip", u: 0.74, v: 0.38, width: 0.05, height: 0.36, color: [0.68, 0.86, 1], colorKey: "cool", intensity: 8, softness: 0.35 },
  ]);

  const mapCanvasRef = useRef<HTMLCanvasElement>(null);

  const spec: HdriSpec = useMemo(() => {
    const base = AMBIENT_BASE[ambient];
    return {
      slug: `custom-${ambient}-hdri`,
      name: "Custom Studio Rig",
      category: "studio-softbox",
      categoryLabel: "Custom Composer",
      seed: 42,
      kelvin: base.kelvin,
      evRange: hasSun ? 14.2 : 11.4,
      contrastLabel: "High Contrast",
      skyZenith: base.zenith,
      skyHorizon: base.horizon,
      groundHorizon: [base.horizon[0] * 0.45, base.horizon[1] * 0.45, base.horizon[2] * 0.45],
      groundNadir: [0.03, 0.03, 0.035],
      hasSun,
      sunU,
      sunV,
      sunColor: [1, 0.9, 0.75],
      sunIntensity: 24,
      sunRadius: 0.035,
      cloudDensity: ambient === "daylight" ? 0.35 : 0,
      gridFloor: ambient === "cyber",
      lights,
      tags: ["custom hdri"],
    };
  }, [ambient, hasSun, sunU, sunV, lights]);

  useEffect(() => {
    const canvas = mapCanvasRef.current;
    if (!canvas) return;
    const floats = renderEquirectangularFloat(spec, 320, 160);
    const rendered = renderToneMappedCanvas(floats, 320, 160, 0);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      canvas.width = 320;
      canvas.height = 160;
      ctx.drawImage(rendered, 0, 0);
    }
  }, [spec]);

  const addLight = () => {
    if (lights.length >= 5) return;
    setLights((prev) => [
      ...prev,
      {
        id: Date.now(),
        shape: prev.length % 2 === 0 ? "ring" : "rect",
        u: 0.48,
        v: 0.28,
        width: 0.14,
        height: 0.18,
        color: [1, 0.72, 0.42],
        colorKey: "warm",
        intensity: 8,
        softness: 0.5,
      },
    ]);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
          Interactive 32-Bit Light Rig Studio
        </p>
        <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">
          Custom HDRI Softbox &amp; Sky <span className="text-gradient">Composer</span>
        </h1>
        <p className="text-base leading-relaxed text-muted sm:text-lg">
          Place virtual softboxes, hair rim tubes, beauty rings, and horizon suns in 360° equirectangular space, inspect live reflections, and export valid .HDR files.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-surface/70 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                label="Environment Base"
                value={ambient}
                onChange={(v) => setAmbient(v as keyof typeof AMBIENT_BASE)}
                options={[
                  { value: "studio", label: "Dark Studio Cyclorama" },
                  { value: "daylight", label: "Atmospheric Daylight" },
                  { value: "sunset", label: "Golden Sunset" },
                  { value: "cyber", label: "Cyber Night Grid" },
                ]}
              />
              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => setHasSun((s) => !s)}
                  className={`h-11 rounded-full border px-4 text-[13px] font-semibold transition ${
                    hasSun
                      ? "border-transparent bg-fg text-bg"
                      : "border-line bg-bg/70 text-muted hover:border-line-strong hover:text-fg"
                  }`}
                >
                  {hasSun ? "Sun Disc: ON" : "Add Solar Disc"}
                </button>
              </div>
            </div>

            {hasSun && (
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-line bg-bg/60 p-3">
                <div>
                  <div className="flex justify-between font-mono text-[10px] text-subtle">
                    <span>Sun Azimuth</span>
                    <span>{Math.round(sunU * 360)}°</span>
                  </div>
                  <input type="range" min={0} max={1} step={0.02} value={sunU} onChange={(e) => setSunU(Number(e.target.value))} className="mt-1.5 w-full accent-amber-400" />
                </div>
                <div>
                  <div className="flex justify-between font-mono text-[10px] text-subtle">
                    <span>Sun Height</span>
                    <span>{Math.round((0.5 - sunV) * 180)}°</span>
                  </div>
                  <input type="range" min={0.08} max={0.48} step={0.01} value={sunV} onChange={(e) => setSunV(Number(e.target.value))} className="mt-1.5 w-full accent-amber-400" />
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
                Studio Light Panels ({lights.length}/5)
              </span>
              <button
                type="button"
                disabled={lights.length >= 5}
                onClick={addLight}
                className="inline-flex items-center gap-1 rounded-full bg-fg px-3 py-1.5 text-xs font-semibold text-bg disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Light
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {lights.map((l, idx) => (
                <div key={l.id} className="rounded-xl border border-line bg-bg/60 p-3">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <span className="font-mono text-[11px] font-semibold text-accent">LIGHT #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setLights((prev) => prev.filter((x) => x.id !== l.id))}
                      className="grid h-8 w-8 place-items-center rounded-full text-subtle hover:text-rose-400"
                      aria-label="Remove light"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <CustomSelect
                      value={l.shape}
                      onChange={(shape) =>
                        setLights((prev) =>
                          prev.map((x) => (x.id === l.id ? { ...x, shape: shape as LightPanelSpec["shape"] } : x))
                        )
                      }
                      options={[
                        { value: "rect", label: "Rect Softbox" },
                        { value: "strip", label: "Rim Strip" },
                        { value: "ring", label: "Beauty Ring" },
                        { value: "disc", label: "Octabox Disc" },
                      ]}
                    />
                    <CustomSelect
                      value={l.colorKey}
                      onChange={(key) => {
                        const found = LIGHT_COLORS.find((c) => c.value === key) ?? LIGHT_COLORS[0];
                        setLights((prev) =>
                          prev.map((x) => (x.id === l.id ? { ...x, colorKey: key, color: found.rgb } : x))
                        );
                      }}
                      options={LIGHT_COLORS.map((c) => ({ value: c.value, label: c.label }))}
                    />
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-subtle">Pan {Math.round(l.u * 360)}°</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={l.u}
                        onChange={(e) => {
                          const u = Number(e.target.value);
                          setLights((prev) => prev.map((x) => (x.id === l.id ? { ...x, u } : x)));
                        }}
                        className="w-full accent-rose-400"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-subtle">Tilt {Math.round(l.v * 100)}%</span>
                      <input
                        type="range"
                        min={0.08}
                        max={0.6}
                        step={0.02}
                        value={l.v}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setLights((prev) => prev.map((x) => (x.id === l.id ? { ...x, v } : x)));
                        }}
                        className="w-full accent-rose-400"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-subtle">EV {l.intensity}</span>
                      <input
                        type="range"
                        min={2}
                        max={24}
                        step={1}
                        value={l.intensity}
                        onChange={(e) => {
                          const intensity = Number(e.target.value);
                          setLights((prev) => prev.map((x) => (x.id === l.id ? { ...x, intensity } : x)));
                        }}
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface/70 p-4">
            <span className="text-[11px] font-medium text-subtle">
              Live 2:1 Equirectangular Map
            </span>
            <canvas ref={mapCanvasRef} className="mt-2 aspect-[2/1] w-full rounded-xl border border-line object-cover" />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <HdriViewport3D spec={spec} />
        </div>
      </div>
    </div>
  );
}
