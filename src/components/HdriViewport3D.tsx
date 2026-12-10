"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Download, Eye, RotateCcw, Upload } from "lucide-react";
import {
  encodeRadianceHdr,
  exportCubemapZip,
  renderEquirectangularFloat,
  renderToneMappedCanvas,
} from "@/lib/hdri/generator";
import type { HdriSpec } from "@/lib/hdri/types";
import { CustomSelect } from "./CustomSelect";

export type ProbeRigMode = "quartet" | "carcoat" | "crystal" | "torus" | "monolith";

const RIG_OPTIONS = [
  { value: "quartet", label: "VFX Probe Quartet" },
  { value: "carcoat", label: "Clearcoat Car Shell" },
  { value: "crystal", label: "Cut Crystal Prism" },
  { value: "torus", label: "Copper Torus Knot" },
  { value: "monolith", label: "Studio Reflector Blocks" },
];

function triggerDownload(bytes: BlobPart, filename: string, mime: string) {
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildProbeMesh(mode: ProbeRigMode): THREE.Group {
  const group = new THREE.Group();

  // Calibrated matte studio pedestal disc to ground lighting contrast
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.85, 0.1, 64),
    new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.2, roughness: 0.45 })
  );
  plinth.position.y = -1.16;
  group.add(plinth);

  if (mode === "quartet") {
    const geo = new THREE.SphereGeometry(0.64, 56, 40);
    const chrome = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.015 })
    );
    chrome.position.set(-0.88, 0.25, 0);

    const clay = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.0, roughness: 0.88 })
    );
    clay.position.set(0.88, 0.25, 0);

    const gold = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 48, 32),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 1, roughness: 0.14 })
    );
    gold.position.set(-0.46, -0.64, 0.55);

    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 48, 32),
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        metalness: 0,
        roughness: 0.02,
        transmission: 0.96,
        ior: 1.54,
        thickness: 1.4,
      })
    );
    glass.position.set(0.46, -0.64, 0.55);
    group.add(chrome, clay, gold, glass);
    return group;
  }

  if (mode === "carcoat") {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1.06, 64, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xdc2626,
        metalness: 0.72,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
      })
    );
    shell.scale.set(1.26, 0.72, 0.96);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.26, 0.06, 28, 96),
      new THREE.MeshStandardMaterial({ color: 0xf4f4f5, metalness: 1, roughness: 0.06 })
    );
    ring.rotation.x = Math.PI * 0.42;
    group.add(shell, ring);
    return group;
  }

  if (mode === "crystal") {
    const gem = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.08, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        metalness: 0,
        roughness: 0.015,
        transmission: 0.97,
        ior: 1.8,
        thickness: 2.2,
        flatShading: true,
      })
    );
    group.add(gem);
    return group;
  }

  if (mode === "torus") {
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.78, 0.26, 180, 36),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.98, roughness: 0.1 })
    );
    group.add(knot);
    return group;
  }

  const matMetal = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.98, roughness: 0.06 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.4, roughness: 0.35 });
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.4, 0.92), matMetal);
  b1.position.set(-0.35, -0.1, 0);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.82, 0.78), matDark);
  b2.position.set(0.62, -0.38, 0.35);
  group.add(b1, b2);
  return group;
}

export function HdriViewport3D({
  spec,
  cinemaStage = false,
}: {
  spec: HdriSpec;
  cinemaStage?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [rig, setRig] = useState<ProbeRigMode>("quartet");
  const [exposure, setExposure] = useState(0);
  const [azShift, setAzShift] = useState(0);
  const [bgBlur, setBgBlur] = useState(0.06);
  const [showPip, setShowPip] = useState(true);
  const [pipSrc, setPipSrc] = useState<string>("");
  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const meshRootRef = useRef<THREE.Group | null>(null);
  const envTargetRef = useRef<THREE.WebGLRenderTarget | null>(null);
  const rawTexRef = useRef<THREE.Texture | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100);
    camera.position.set(0, 0.55, 4.25);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;

    const meshRoot = new THREE.Group();
    scene.add(meshRoot);
    meshRootRef.current = meshRoot;
    meshRoot.add(buildProbeMesh("quartet"));

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      envTargetRef.current?.dispose();
      rawTexRef.current?.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (customModelName) return;
    const root = meshRootRef.current;
    if (!root) return;
    root.clear();
    root.add(buildProbeMesh(rig));
  }, [rig, customModelName]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    if (!renderer || !scene) return;

    const eqW = 320;
    const eqH = 160;
    const floatRgba = renderEquirectangularFloat(spec, eqW, eqH, { sunAzimuthShift: azShift });
    const pipCanvas = renderToneMappedCanvas(floatRgba, eqW, eqH, exposure);
    setPipSrc(pipCanvas.toDataURL("image/jpeg", 0.85));

    let nextTex: THREE.Texture;
    try {
      const dataTex = new THREE.DataTexture(floatRgba, eqW, eqH, THREE.RGBAFormat, THREE.FloatType);
      dataTex.mapping = THREE.EquirectangularReflectionMapping;
      dataTex.minFilter = THREE.LinearFilter;
      dataTex.magFilter = THREE.LinearFilter;
      dataTex.generateMipmaps = false;
      dataTex.flipY = true;
      dataTex.needsUpdate = true;
      nextTex = dataTex;

      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const rt = pmrem.fromEquirectangular(dataTex);
      envTargetRef.current?.dispose();
      envTargetRef.current = rt;
      scene.environment = rt.texture;
      scene.background = dataTex;
      pmrem.dispose();
    } catch {
      const cTex = new THREE.CanvasTexture(pipCanvas);
      cTex.mapping = THREE.EquirectangularReflectionMapping;
      cTex.colorSpace = THREE.SRGBColorSpace;
      nextTex = cTex;
      scene.environment = cTex;
      scene.background = cTex;
    }

    rawTexRef.current?.dispose();
    rawTexRef.current = nextTex;
  }, [spec, azShift]);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.toneMappingExposure = Math.pow(2, exposure);
    }
    if (sceneRef.current) {
      sceneRef.current.backgroundBlurriness = bgBlur;
    }
  }, [exposure, bgBlur]);

  const onGlbUpload = async (file: File) => {
    const loader = new GLTFLoader();
    const buf = await file.arrayBuffer();
    loader.parse(buf, "", (gltf) => {
      const root = meshRootRef.current;
      if (!root) return;
      root.clear();
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const scale = 2.0 / Math.max(size.x, size.y, size.z, 0.001);
      model.position.sub(center);
      model.scale.setScalar(scale);
      root.add(model);
      setCustomModelName(file.name);
    });
  };

  const handleDownloadHdr = async (w: number, h: number) => {
    setExporting("hdr");
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, w, h, { sunAzimuthShift: azShift, exposureBoost: exposure });
    const bytes = encodeRadianceHdr(floats, w, h);
    triggerDownload(bytes as unknown as BlobPart, `${spec.slug}-${w}x${h}.hdr`, "application/octet-stream");
    setExporting(null);
  };

  const handleDownloadPng = async (w: number, h: number) => {
    setExporting("png");
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, w, h, { sunAzimuthShift: azShift });
    const canvas = renderToneMappedCanvas(floats, w, h, exposure);
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, `${spec.slug}-${w}x${h}.png`, "image/png");
      setExporting(null);
    }, "image/png");
  };

  const handleDownloadCubemap = async () => {
    setExporting("zip");
    await new Promise((r) => setTimeout(r, 20));
    const floats = renderEquirectangularFloat(spec, 1024, 512, { sunAzimuthShift: azShift });
    const zipBytes = await exportCubemapZip(floats, 1024, 512, 512, exposure, spec);
    triggerDownload(zipBytes as unknown as BlobPart, `${spec.slug}-cubemap.zip`, "application/zip");
    setExporting(null);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/90 shadow-2xl shadow-black/70">
      <div className="relative bg-black">
        <div ref={hostRef} className={cinemaStage ? "h-80 w-full sm:h-[430px]" : "h-72 w-full sm:h-96"} />

        {/* Telemetry HUD Top Left */}
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
          <span className="rounded-lg border border-zinc-700/80 bg-zinc-950/85 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-400">
            {spec.name}
          </span>
          <span className="hidden rounded-lg border border-zinc-700/80 bg-zinc-950/85 px-2 py-1 font-mono text-[10.5px] font-bold text-sky-400 sm:inline">
            {spec.kelvin}K · {spec.evRange} EV
          </span>
          {customModelName && (
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-950/85 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300">
              {customModelName}
            </span>
          )}
        </div>

        {/* Equirectangular PiP Minimap */}
        <div className="absolute right-4 top-4 hidden flex-col items-end gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => setShowPip((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-200 hover:border-amber-400"
          >
            <Eye className="h-3 w-3 text-amber-400" />
            {showPip ? "Hide 2:1 Map" : "Show 2:1 Map"}
          </button>
          {showPip && pipSrc && (
            <img
              src={pipSrc}
              alt="Live 2:1 HDRI map preview"
              className="hidden h-16 w-32 rounded-lg border border-zinc-700/90 object-cover shadow-lg sm:block"
            />
          )}
        </div>

        <span className="pointer-events-none absolute bottom-3 right-4 rounded-md bg-zinc-950/80 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          Orbit · Scroll zoom
        </span>
      </div>

      {/* Studio Optical Dock */}
      <div className="border-t border-zinc-800 bg-zinc-950/90 p-3.5 sm:px-5">
        <div className="grid items-center gap-3.5 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <CustomSelect
              label="Calibration Probe"
              placement="top"
              value={rig}
              onChange={(v) => {
                setCustomModelName(null);
                setRig(v as ProbeRigMode);
              }}
              options={RIG_OPTIONS}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 lg:col-span-5">
            <div>
              <div className="flex justify-between gap-1 whitespace-nowrap font-mono text-[10px] font-semibold text-zinc-400">
                <span>Exposure</span>
                <span className="text-amber-400">{exposure >= 0 ? `+${exposure.toFixed(1)}` : exposure.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.1}
                value={exposure}
                onChange={(e) => setExposure(Number(e.target.value))}
                className="mt-2 w-full accent-amber-400"
              />
            </div>

            <div>
              <div className="flex justify-between gap-1 whitespace-nowrap font-mono text-[10px] font-semibold text-zinc-400">
                <span>Sun Pan</span>
                <span className="text-sky-400">{Math.round(azShift * 360)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={azShift}
                onChange={(e) => setAzShift(Number(e.target.value))}
                className="mt-2 w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between gap-1 whitespace-nowrap font-mono text-[10px] font-semibold text-zinc-400">
                <span>Blur</span>
                <span className="text-zinc-200">{Math.round(bgBlur * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.6}
                step={0.02}
                value={bgBlur}
                onChange={(e) => setBgBlur(Number(e.target.value))}
                className="mt-2 w-full accent-zinc-200"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 lg:col-span-4">
            <button
              type="button"
              disabled={!!exporting}
              onClick={() => void handleDownloadHdr(1024, 512)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting === "hdr" ? "Encoding..." : ".HDR"}
            </button>
            <button
              type="button"
              disabled={!!exporting}
              onClick={() => void handleDownloadPng(2048, 1024)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-100 hover:border-amber-400/50"
            >
              <Download className="h-3.5 w-3.5" />
              2K PNG
            </button>
            <button
              type="button"
              disabled={!!exporting}
              onClick={() => void handleDownloadCubemap()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-100 hover:border-sky-400/50"
            >
              <Download className="h-3.5 w-3.5" />
              ZIP
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs font-semibold text-zinc-200 hover:border-sky-400">
              <Upload className="h-3.5 w-3.5 text-sky-400" />
              .GLB
              <input
                type="file"
                accept=".glb,.gltf"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onGlbUpload(f);
                }}
              />
            </label>
            {customModelName && (
              <button
                type="button"
                onClick={() => setCustomModelName(null)}
                title="Reset default probes"
                className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
