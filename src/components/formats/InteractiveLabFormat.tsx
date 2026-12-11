"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useAtom, useSetAtom } from "jotai";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gamepad2,
  CheckCircle2,
  Shuffle,
  CopyPlus,
  Trash2,
  Sparkles,
  AlertCircle,
  Layers,
} from "lucide-react";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordChallengeSolved } from "@/lib/gamification";

/* Helper: Create crisp labeled Sprite for Three.js so 3D elements are NEVER unlabeled */
function makeLabelSprite(text: string, bgColor = "#1e293b", textColor = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(16, 20, 224, 88, 28);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.25, 0.62, 1);
  return sprite;
}

/* =========================================================
   Responsive 3D Hasse Lattice for P({a, b, c}) with Crisp Labels
   ========================================================= */
function PowerSet3DLattice({ activeMask }: { activeMask: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#131c29");

    const getSize = () => ({
      w: Math.max(260, el.clientWidth || 640),
      h: 320,
    });

    const { w, h } = getSize();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 1.8, 7.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "320px";
    renderer.domElement.style.display = "block";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dir = new THREE.DirectionalLight(0xfff4e0, 1.2);
    dir.position.set(4, 6, 5);
    scene.add(dir);

    const group = new THREE.Group();
    scene.add(group);

    const coords = (mask: number) => {
      const level = (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
      const y = (level - 1.5) * 1.25;
      // Distinct, well-separated positions per mask so labels NEVER collide!
      const posMap: Record<number, [number, number]> = {
        0: [0, 0],
        1: [-2.1, 0.4],
        2: [0.0, -1.7],
        4: [2.1, 0.5],
        3: [-1.9, -1.1],
        5: [0.1, 1.85],
        6: [2.0, -0.9],
        7: [0, 0],
      };
      const [x, z] = posMap[mask] ?? [0, 0];
      return new THREE.Vector3(x, y, z);
    };

    const labels = ["∅", "{a}", "{b}", "{a,b}", "{c}", "{a,c}", "{b,c}", "{a,b,c}"];

    // Edges
    for (let m = 0; m < 8; m++) {
      for (let bit = 0; bit < 3; bit++) {
        if ((m & (1 << bit)) === 0) {
          const target = m | (1 << bit);
          const inSub = (target & activeMask) === target;
          const edgeMat = new THREE.LineBasicMaterial({
            color: inSub ? 0x68b88a : 0x475569,
            transparent: true,
            opacity: inSub ? 0.95 : 0.45,
          });
          const geo = new THREE.BufferGeometry().setFromPoints([coords(m), coords(target)]);
          group.add(new THREE.Line(geo, edgeMat));
        }
      }
    }

    // Labeled nodes
    const sphereGeo = new THREE.SphereGeometry(0.24, 24, 24);
    for (let m = 0; m < 8; m++) {
      const isSelected = m === activeMask;
      const isSubset = (m & activeMask) === m;
      const color = isSelected ? 0xe88058 : isSubset ? 0x57be8e : 0x475569;
      const pos = coords(m);

      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color,
          emissive: isSelected ? 0x7c2d12 : 0x000000,
          roughness: 0.3,
        })
      );
      mesh.position.copy(pos);
      if (isSelected) mesh.scale.setScalar(1.3);
      group.add(mesh);

      const sprite = makeLabelSprite(
        labels[m],
        isSelected ? "#c85a32" : isSubset ? "#2d6a4f" : "#1e293b",
        "#ffffff"
      );
      sprite.position.set(pos.x, pos.y + 0.48, pos.z);
      group.add(sprite);
    }

    const resizeObserver = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    resizeObserver.observe(el);

    let frameId = 0;
    function animate() {
      frameId = requestAnimationFrame(animate);
      group.rotation.y += 0.0055;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  }, [activeMask]);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-strong)" }}>
      <div ref={containerRef} className="w-full h-[320px]" />
      <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <span className="rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-[11px] text-white/90">
          Oranye = Pilihanmu · Hijau = Semua himpunan bagiannya
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   Responsive 3D Glass-Vessel & Equivalence Beam Stage for Ekstensionalitas
   ========================================================= */
function Extensionality3DVessels({
  uniqueA,
  uniqueB,
  getName,
}: {
  uniqueA: string[];
  uniqueB: string[];
  getName: (id: string) => string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#101724");

    const getSize = () => ({ w: Math.max(260, el.clientWidth || 640), h: 300 });
    const { w, h } = getSize();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 2.0, 7.4);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "300px";
    renderer.domElement.style.display = "block";
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const grid = new THREE.GridHelper(16, 28, 0x1f5c6e, 0x182334);
    grid.position.y = -1.45;
    scene.add(grid);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const light = new THREE.DirectionalLight(0xfff4e0, 1.3);
    light.position.set(4, 7, 5);
    scene.add(light);

    const group = new THREE.Group();
    scene.add(group);

    const isEqual =
      uniqueA.length === uniqueB.length && uniqueA.every((x) => uniqueB.includes(x));

    // Two translucent glass-like vessel cylinders
    const vesselGeo = new THREE.CylinderGeometry(1.45, 1.25, 1.4, 36, 1, true);
    const vesselMatA = new THREE.MeshStandardMaterial({
      color: isEqual ? 0x49b6c6 : 0xf06449,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      roughness: 0.2,
    });
    const vesselMatB = new THREE.MeshStandardMaterial({
      color: isEqual ? 0x49b6c6 : 0xebc163,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      roughness: 0.2,
    });

    const vesselA = new THREE.Mesh(vesselGeo, vesselMatA);
    vesselA.position.set(-2.05, -0.35, 0);
    group.add(vesselA);

    const vesselB = new THREE.Mesh(vesselGeo, vesselMatB);
    vesselB.position.set(2.05, -0.35, 0);
    group.add(vesselB);

    // Vessel labels
    const lblA = makeLabelSprite("Wadah A", isEqual ? "#1f5c6e" : "#b83b2a", "#ffffff");
    lblA.position.set(-2.05, -1.25, 0.4);
    lblA.scale.set(1.5, 0.65, 1);
    group.add(lblA);

    const lblB = makeLabelSprite("Wadah B", isEqual ? "#1f5c6e" : "#b58124", "#ffffff");
    lblB.position.set(2.05, -1.25, 0.4);
    lblB.scale.set(1.5, 0.65, 1);
    group.add(lblB);

    const colorMap: Record<string, number> = {
      "1": 0xf06449,
      "2": 0xebc163,
      "3": 0x49b6c6,
      "4": 0x60a5fa,
      "5": 0xc084fc,
      "6": 0xf472b6,
    };

    const posA = new Map<string, THREE.Vector3>();
    const posB = new Map<string, THREE.Vector3>();
    const sphereGeo = new THREE.OctahedronGeometry(0.26, 2);

    uniqueA.forEach((id, i) => {
      const ang = (i / Math.max(1, uniqueA.length)) * Math.PI * 2 + 0.35;
      const p = new THREE.Vector3(-2.1 + Math.cos(ang) * 0.92, -0.08 + i * 0.32, Math.sin(ang) * 0.92);
      posA.set(id, p);
      const matched = uniqueB.includes(id);
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color: colorMap[id] ?? 0xffffff,
          emissive: matched ? 0x000000 : 0x7f1d1d,
          roughness: 0.25,
        })
      );
      mesh.position.copy(p);
      group.add(mesh);

      const sp = makeLabelSprite(getName(id), matched ? "#1e293b" : "#991b1b", "#ffffff");
      sp.position.set(p.x, p.y + 0.48, p.z);
      sp.scale.set(1.15, 0.52, 1);
      group.add(sp);
    });

    uniqueB.forEach((id, i) => {
      const ang = (i / Math.max(1, uniqueB.length)) * Math.PI * 2 + 1.05;
      const p = new THREE.Vector3(2.1 + Math.cos(ang) * 0.92, -0.08 + i * 0.32, Math.sin(ang) * 0.92);
      posB.set(id, p);
      const matched = uniqueA.includes(id);
      const mesh = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshStandardMaterial({
          color: colorMap[id] ?? 0xffffff,
          emissive: matched ? 0x000000 : 0x7f1d1d,
          roughness: 0.25,
        })
      );
      mesh.position.copy(p);
      group.add(mesh);

      const sp = makeLabelSprite(getName(id), matched ? "#1e293b" : "#991b1b", "#ffffff");
      sp.position.set(p.x, p.y + 0.48, p.z);
      sp.scale.set(1.15, 0.52, 1);
      group.add(sp);
    });

    // Luminous Bezier Equivalence Arcs connecting matching elements across A <-> B!
    uniqueA.forEach((id) => {
      const p1 = posA.get(id);
      const p2 = posB.get(id);
      if (p1 && p2) {
        const mid = new THREE.Vector3(0, Math.max(p1.y, p2.y) + 1.05, (p1.z + p2.z) * 0.5);
        const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
        const pts = curve.getPoints(24);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({
          color: isEqual ? 0x49b6c6 : 0xebc163,
          transparent: true,
          opacity: 0.85,
        });
        group.add(new THREE.Line(lineGeo, lineMat));
      }
    });

    const ro = new ResizeObserver(() => {
      const next = getSize();
      camera.aspect = next.w / next.h;
      camera.updateProjectionMatrix();
      renderer.setSize(next.w, next.h);
    });
    ro.observe(el);

    let rafId = 0;
    let t = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      t += 0.008;
      group.rotation.y = Math.sin(t) * 0.22;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [uniqueA, uniqueB, getName]);

  return (
    <div className="rounded-2xl overflow-hidden border relative" style={{ borderColor: "var(--border-strong)" }}>
      <div ref={containerRef} className="w-full h-[300px]" />
      <div className="absolute bottom-2.5 left-3 rounded-full bg-black/60 backdrop-blur-xs px-3 py-1 text-[11px] text-white/90">
        Garis lengkung menghubungkan pasangan unsur yang cocok antara Wadah A dan Wadah B
      </div>
    </div>
  );
}

/* =========================================================
   LAB 1: EKSTENSIONALITAS (Tactile Interactive Vessels + Sieve + Quiz)
   ========================================================= */
const ALL_ITEMS = [
  { id: "1", label: "1", spice: "Cengkih", color: "#c85a32" },
  { id: "2", label: "2", spice: "Pala", color: "#c6871b" },
  { id: "3", label: "3", spice: "Kayu Manis", color: "#2f6f52" },
  { id: "4", label: "4", spice: "Kapulaga", color: "#2b59c3" },
  { id: "5", label: "5", spice: "Lada", color: "#7c3aed" },
  { id: "6", label: "6", spice: "Jahe", color: "#be185d" },
];

function ExtensionalityLabs() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);

  const [labelMode, setLabelMode] = useState<"spice" | "number">("spice");
  const [listA, setListA] = useState<string[]>(["1", "2", "3"]);
  const [listB, setListB] = useState<string[]>(["3", "1", "2", "1"]);
  const [dupFlash, setDupFlash] = useState<string | null>(null);

  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");
  const [emptyAnswer, setEmptyAnswer] = useState<string | null>(null);

  const setA = Array.from(new Set(listA)).sort();
  const setB = Array.from(new Set(listB)).sort();
  const isEqual = setA.length === setB.length && setA.every((v, i) => v === setB[i]);

  const onlyInA = setA.filter((x) => !setB.includes(x));
  const onlyInB = setB.filter((x) => !setA.includes(x));

  const getName = (id: string) => {
    const found = ALL_ITEMS.find((i) => i.id === id);
    if (!found) return id;
    return labelMode === "spice" ? found.spice : found.label;
  };

  function toggleItem(which: "A" | "B", id: string) {
    const updater = (prev: string[]) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    if (which === "A") setListA(updater);
    else setListB(updater);
  }

  function addDuplicate(which: "A" | "B") {
    const target = which === "A" ? listA : listB;
    if (target.length === 0) return;
    const pick = target[0];
    if (which === "A") setListA((prev) => [...prev, pick]);
    else setListB((prev) => [...prev, pick]);
    setDupFlash(`${which}-${pick}-${Date.now()}`);
    setTimeout(() => setDupFlash(null), 1400);
  }

  function shuffleList(which: "A" | "B") {
    const shuf = (arr: string[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    if (which === "A") setListA(shuf);
    else setListB(shuf);
  }

  const universe = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const filtered = universe.filter((n) => {
    if (sieveRule === "perfect") return n === 6;
    if (sieveRule === "even") return n % 2 === 0;
    return n < 4;
  });

  async function solveChallenge(id: string, title: string) {
    const res = await recordChallengeSolved(gamification, id, 30);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      setToast({
        id: Date.now(),
        title,
        xp: res.newlyEarnedXp,
        badgeName: res.newBadges[0]?.name,
      });
    }
  }

  return (
    <div className="space-y-10">
      {/* Eksperimen 1: Wadah Kembar Interaktif */}
      <section className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
              Percobaan 1 · Bandingkan Dua Wadah
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Uji Sendiri: Apakah Urutan & Pengulangan Mengubah Isi?
            </h2>
          </div>

          <div className="flex items-center gap-1.5 rounded-full p-1" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <button
              type="button"
              onClick={() => setLabelMode("spice")}
              className="rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: labelMode === "spice" ? "var(--bg-surface)" : "transparent",
              }}
            >
              Rempah
            </button>
            <button
              type="button"
              onClick={() => setLabelMode("number")}
              className="rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: labelMode === "number" ? "var(--bg-surface)" : "transparent",
              }}
            >
              Angka 1–6
            </button>
          </div>
        </div>

        {/* 3D Interactive Equivalence Beam Stage */}
        <Extensionality3DVessels uniqueA={setA} uniqueB={setB} getName={getName} />

        {/* Live Verdict Banner */}
        <motion.div
          layout
          className="rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: isEqual
              ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
              : "color-mix(in srgb, var(--accent-primary) 14%, var(--bg-surface))",
            border: `1px solid ${isEqual ? "var(--accent-secondary)" : "var(--accent-primary)"}`,
          }}
        >
          <div className="flex items-center gap-2.5">
            {isEqual ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: "var(--accent-secondary)" }} />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" style={{ color: "var(--accent-primary)" }} />
            )}
            <div className="text-sm font-semibold">
              {isEqual
                ? "A = B · Keduanya satu himpunan yang sama persis!"
                : "A ≠ B · Ada unsur pembeda di antara kedua wadah:"}
              {!isEqual && (
                <span className="font-normal ml-1.5" style={{ color: "var(--ink-secondary)" }}>
                  {onlyInA.length > 0 && `Hanya di A: ${onlyInA.map(getName).join(", ")}. `}
                  {onlyInB.length > 0 && `Hanya di B: ${onlyInB.map(getName).join(", ")}.`}
                </span>
              )}
            </div>
          </div>
          {dupFlash && (
            <span className="text-xs font-semibold animate-pulse" style={{ color: "var(--accent-gold)" }}>
              Duplikat ditambahkan — tetapi anggota unik tetap sama!
            </span>
          )}
        </motion.div>

        {/* Two Interactive Vessels Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(["A", "B"] as const).map((which) => {
            const list = which === "A" ? listA : listB;
            const unique = which === "A" ? setA : setB;
            return (
              <div
                key={which}
                className="rounded-3xl p-5 space-y-4"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  border: `1.5px solid ${
                    isEqual ? "var(--accent-secondary)" : "var(--border-strong)"
                  }`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-lg font-bold">Wadah {which}</div>
                    <div className="text-xs" style={{ color: "var(--ink-muted)" }}>
                      Tertulis {list.length} catatan → <strong>{unique.length}</strong> anggota unik
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => shuffleList(which)}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                    >
                      <Shuffle className="h-3 w-3" /> Acak
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => addDuplicate(which)}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                    >
                      <CopyPlus className="h-3 w-3" /> Gandakan
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => (which === "A" ? setListA([]) : setListB([]))}
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer text-rose-600"
                      style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
                      title="Kosongkan wadah"
                    >
                      <Trash2 className="h-3 w-3" />
                    </motion.button>
                  </div>
                </div>

                {/* Animated Chips inside Vessel */}
                <div
                  className="min-h-[92px] rounded-2xl p-3.5 flex flex-wrap items-center gap-2"
                  style={{ backgroundColor: "var(--bg-surface)", border: "1px dashed var(--border-strong)" }}
                >
                  <AnimatePresence mode="popLayout">
                    {list.length === 0 ? (
                      <motion.span
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm italic mx-auto"
                        style={{ color: "var(--ink-muted)" }}
                      >
                        Kosong (∅)
                      </motion.span>
                    ) : (
                      list.map((id, idx) => {
                        const info = ALL_ITEMS.find((i) => i.id === id);
                        const isDup = list.indexOf(id) !== idx;
                        return (
                          <motion.span
                            key={`${id}-${idx}`}
                            layout
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: isDup ? 0.6 : 1 }}
                            exit={{ scale: 0.6, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 360, damping: 24 }}
                            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow-xs"
                            style={{
                              backgroundColor: info?.color ?? "#334155",
                              outline: isDup ? "2px dashed rgba(255,255,255,0.75)" : "none",
                            }}
                          >
                            {getName(id)}
                            {isDup && <span className="text-[10px] opacity-90">(ulang)</span>}
                          </motion.span>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>

                {/* Toggle Palette */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold" style={{ color: "var(--ink-muted)" }}>
                    Klik untuk memasukkan / mengeluarkan:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_ITEMS.map((item) => {
                      const active = unique.includes(item.id);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileTap={{ scale: 0.93 }}
                          onClick={() => toggleItem(which, item.id)}
                          className="rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all"
                          style={{
                            backgroundColor: active ? item.color : "var(--bg-surface)",
                            color: active ? "#fff" : "var(--ink-primary)",
                            border: `1px solid ${active ? item.color : "var(--border-hairline)"}`,
                          }}
                        >
                          {active ? "✓ " : "+ "}
                          {labelMode === "spice" ? item.spice : item.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Eksperimen 2: Saringan Sifat */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
            Percobaan 2 · Saringan Sifat
          </span>
          <h2 className="font-display text-2xl font-bold mt-1">
            Menyaring Angka 1 sampai 10 dengan Aturan <MathTex tex="\Setabs{x}{\phi(x)}" />
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "perfect", label: "Bilangan Sempurna (jumlah pembagi sejatinya = dirinya)" },
            { id: "lt4", label: "Bilangan kurang dari 4" },
            { id: "even", label: "Bilangan Genap" },
          ].map((r) => (
            <motion.button
              key={r.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setSieveRule(r.id as "perfect" | "even" | "lt4")}
              className="rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor:
                  sieveRule === r.id ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: sieveRule === r.id ? "#fff" : "var(--ink-primary)",
              }}
            >
              {r.label}
            </motion.button>
          ))}
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {universe.map((n) => {
            const pass = filtered.includes(n);
            return (
              <motion.div
                key={n}
                animate={{ scale: pass ? 1.05 : 0.94, opacity: pass ? 1 : 0.38 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className="rounded-xl py-3 text-center font-mono-code font-bold"
                style={{
                  backgroundColor: pass
                    ? "color-mix(in srgb, var(--accent-secondary) 22%, var(--bg-surface))"
                    : "var(--bg-canvas)",
                  border: `1.5px solid ${
                    pass ? "var(--accent-secondary)" : "var(--border-hairline)"
                  }`,
                }}
              >
                {n}
              </motion.div>
            );
          })}
        </div>

        <div className="paper-inset rounded-2xl p-4 text-sm">
          Yang lolos saringan:{" "}
          <strong className="font-mono-code">
            {"{"}{filtered.join(", ")}{"}"}
          </strong>
          {sieveRule === "perfect" && (
            <span className="ml-2 text-xs" style={{ color: "var(--ink-secondary)" }}>
              — Angka 6 adalah satu-satunya bilangan antara 0 dan 10 yang habis dibagi 1, 2, dan 3 dengan 1 + 2 + 3 = 6!
            </span>
          )}
        </div>
      </section>

      {/* Eksperimen 3: Uji Penalaran (Balanced options, zero giveaways!) */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
          Tantangan Singkat (+30 Poin)
        </span>
        <h2 className="font-display text-2xl font-bold">
          Mengapa Hanya Ada Satu Himpunan Kosong?
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          Bayangkan dua himpunan <MathTex tex="A" /> dan <MathTex tex="B" /> yang sama-sama tidak memiliki satu pun anggota. Alasan manakah yang paling tepat untuk menyimpulkan <MathTex tex="A = B" />?
        </p>

        <div className="space-y-2.5">
          {[
            {
              id: "opt1",
              text: "Karena para ahli matematika sepakat melarang penulisan simbol ∅ lebih dari satu kali dalam satu halaman.",
              ok: false,
            },
            {
              id: "opt2",
              text: "Karena tidak ada satu pun anggota di A yang absen di B, maupun anggota di B yang absen di A.",
              ok: true,
            },
            {
              id: "opt3",
              text: "Karena setiap himpunan kosong selalu menyimpan angka nol (0) sebagai penanda bahwa isinya telah habis.",
              ok: false,
            },
          ].map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setEmptyAnswer(opt.id);
                if (opt.ok) solveChallenge("chal-empty-unique", "Bukti Ketunggalan Himpunan Kosong");
              }}
              className="w-full text-left rounded-2xl p-4 text-sm transition-all cursor-pointer"
              style={{
                backgroundColor:
                  emptyAnswer === opt.id
                    ? opt.ok
                      ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                      : "color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface))"
                    : "var(--bg-canvas)",
                border: `1.5px solid ${
                  emptyAnswer === opt.id
                    ? opt.ok
                      ? "var(--accent-secondary)"
                      : "var(--accent-primary)"
                    : "var(--border-hairline)"
                }`,
              }}
            >
              <RichMathText text={opt.text} />
            </motion.button>
          ))}
        </div>

        {emptyAnswer === "opt2" && (
          <div className="rounded-2xl p-4 text-sm flex items-start gap-2.5" style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, transparent)", color: "var(--accent-secondary)" }}>
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong>Tepat sekali!</strong> Untuk membuktikan dua himpunan berbeda, kita perlu minimal satu anggota pembeda. Karena keduanya kosong, anggota pembeda itu mustahil ada—sehingga keduanya pasti satu himpunan kosong yang tunggal.
            </div>
          </div>
        )}
        {emptyAnswer && emptyAnswer !== "opt2" && (
          <p className="text-xs font-medium" style={{ color: "var(--accent-primary)" }}>
            Belum tepat — coba ingat lagi syarat dua arah kesamaan himpunan: adakah benda yang bisa membedakan A dan B?
          </p>
        )}
      </section>
    </div>
  );
}

/* =========================================================
   LAB 2: HIMPUNAN BAGIAN & HIMPUNAN KUASA
   ========================================================= */
function SubsetsLabs() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);

  const [activeMask, setActiveMask] = useState(3); // {a, b}
  const [powerN, setPowerN] = useState(3);
  const [detectiveAnswer, setDetectiveAnswer] = useState<string | null>(null);

  const baseSymbols = ["a", "b", "c", "d"];
  const activeElems = baseSymbols.slice(0, powerN);

  const allSubsets: string[][] = [];
  for (let m = 0; m < 1 << powerN; m++) {
    const sub: string[] = [];
    for (let i = 0; i < powerN; i++) {
      if (m & (1 << i)) sub.push(activeElems[i]);
    }
    allSubsets.push(sub);
  }

  const maskLabel = (m: number) => {
    const items = ["a", "b", "c"].filter((_, i) => m & (1 << i));
    return items.length === 0 ? "∅" : `{${items.join(", ")}}`;
  };

  async function solveChallenge(id: string, title: string) {
    const res = await recordChallengeSolved(gamification, id, 30);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      setToast({
        id: Date.now(),
        title,
        xp: res.newlyEarnedXp,
        badgeName: res.newBadges[0]?.name,
      });
    }
  }

  return (
    <div className="space-y-10">
      {/* Eksperimen 1: 3D Labeled Hasse Lattice + Interactive 8-Drawer Cabinet */}
      <section className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold tracking-wider" style={{ color: "var(--accent-primary)" }}>
              PERCOBAAN 1 · KISI 3D HIMPUNAN KUASA ℘({"{a, b, c}"})
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Jelajahi 8 Himpunan Bagian yang Saling Terhubung
            </h2>
          </div>
          <span className="rounded-full px-3.5 py-1 text-xs font-mono-code font-bold" style={{ backgroundColor: "var(--bg-elevated)" }}>
            Pilihan: {maskLabel(activeMask)}
          </span>
        </div>

        <PowerSet3DLattice activeMask={activeMask} />

        <p className="text-xs" style={{ color: "var(--ink-secondary)" }}>
          Klik salah satu dari 8 laci di bawah ini: titik oranye adalah himpunan pilihanmu, sedangkan semua titik hijau di bawahnya adalah himpunan bagian yang termuat di dalamnya!
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((m) => (
            <motion.button
              key={m}
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => setActiveMask(m)}
              className="rounded-xl py-2.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
              style={{
                backgroundColor:
                  activeMask === m ? "var(--accent-primary)" : "var(--bg-elevated)",
                color: activeMask === m ? "#fff" : "var(--ink-primary)",
              }}
            >
              {maskLabel(m)}
            </motion.button>
          ))}
        </div>
      </section>

      {/* Eksperimen 2: Pembangkit 2^n */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
              Percobaan 2 · Pola Lipat Dua
            </span>
            <h2 className="font-display text-2xl font-bold mt-1 flex items-center gap-2">
              <Layers className="h-5 w-5" style={{ color: "var(--accent-secondary)" }} />
              Ubah Banyaknya Anggota (<MathTex tex="n" />)
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((n) => (
              <motion.button
                key={n}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setPowerN(n)}
                className="h-9 w-9 rounded-full text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: powerN === n ? "var(--accent-primary)" : "var(--bg-elevated)",
                  color: powerN === n ? "#fff" : "var(--ink-primary)",
                }}
              >
                n={n}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="text-sm">
          Himpunan asal <MathTex tex={`A = ${powerN === 0 ? "\\emptyset" : `\\{${activeElems.join(", ")}\\}`}`} />{" "}
          memiliki <strong>{powerN}</strong> anggota → Himpunan Kuasanya <MathTex tex="\Pow{A}" /> memuat{" "}
          <strong>
            2<sup>{powerN}</sup> = {allSubsets.length}
          </strong>{" "}
          himpunan bagian:
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {allSubsets.map((sub, idx) => {
            const latestElem = activeElems[powerN - 1];
            const isDoubledNew = powerN > 0 && sub.includes(latestElem);
            const sizeColors = [
              "var(--ink-muted)",
              "var(--accent-secondary)",
              "var(--accent-gold)",
              "var(--accent-primary)",
              "#a855f7",
            ];
            const accent = sizeColors[sub.length] ?? "var(--accent-primary)";
            return (
              <motion.div
                key={`${powerN}-${idx}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.02 }}
                className="rounded-xl px-3 py-2.5 text-center font-mono-code text-xs font-semibold flex flex-col items-center gap-1"
                style={{
                  backgroundColor: isDoubledNew
                    ? "color-mix(in srgb, var(--accent-primary) 10%, var(--bg-canvas))"
                    : "var(--bg-canvas)",
                  border: `1.5px solid ${accent}`,
                }}
              >
                <span>{sub.length === 0 ? "∅" : `{${sub.join(", ")}}`}</span>
                <span className="text-[10px] font-sans font-normal" style={{ color: "var(--ink-muted)" }}>
                  {sub.length} isi{isDoubledNew ? ` · baru (+${latestElem})` : ""}
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Eksperimen 3: Tantangan Detektif (Balanced, Zero Spoiler!) */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
          Tantangan Detektif (+30 Poin)
        </span>
        <h2 className="font-display text-2xl font-bold">
          Anggota (<MathTex tex="\in" />) atau Himpunan Bagian (<MathTex tex="\subseteq" />)?
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
          Perhatikan himpunan <MathTex tex="X = \{0, \{0\}\}" />. Bagaimana hubungan <MathTex tex="\{0\}" /> terhadap <MathTex tex="X" />?
        </p>

        <div className="space-y-2.5">
          {[
            { id: "only-in", text: "Hanya merupakan anggota dari X ({0} ∈ X), bukan himpunan bagian.", ok: false },
            { id: "only-sub", text: "Hanya merupakan himpunan bagian dari X ({0} ⊆ X), bukan anggota.", ok: false },
            { id: "both", text: "Merupakan anggota ({0} ∈ X) sekaligus himpunan bagian ({0} ⊆ X).", ok: true },
          ].map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setDetectiveAnswer(opt.id);
                if (opt.ok) solveChallenge("chal-elem-vs-sub", "Detektif Anggota vs Himpunan Bagian");
              }}
              className="w-full text-left rounded-2xl p-4 text-sm transition-all cursor-pointer"
              style={{
                backgroundColor:
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                      : "color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface))"
                    : "var(--bg-canvas)",
                border: `1.5px solid ${
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "var(--accent-secondary)"
                      : "var(--accent-primary)"
                    : "var(--border-hairline)"
                }`,
              }}
            >
              <RichMathText text={opt.text} />
            </motion.button>
          ))}
        </div>

        {detectiveAnswer === "both" && (
          <div className="rounded-2xl p-4 text-sm flex items-start gap-2.5" style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, transparent)", color: "var(--accent-secondary)" }}>
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong>Jeli sekali!</strong> Objek <MathTex tex="\{0\}" /> tertulis langsung di dalam <MathTex tex="X" /> (maka <MathTex tex="\{0\} \in X" />), dan satu-satunya isinya yaitu <MathTex tex="0" /> juga hadir di dalam <MathTex tex="X" /> (maka <MathTex tex="\{0\} \subseteq X" />).
            </div>
          </div>
        )}
        {detectiveAnswer && detectiveAnswer !== "both" && (
          <p className="text-xs font-medium" style={{ color: "var(--accent-primary)" }}>
            Coba periksa lagi keduanya: apakah {"{0}"} duduk langsung di dalam X, dan apakah isi dari {"{0}"} juga ada di dalam X?
          </p>
        )}
      </section>
    </div>
  );
}

/* =========================================================
   LABS FOR TOPIC 3: BEBERAPA HIMPUNAN PENTING
   ========================================================= */
function ImportantSetsLabs() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);

  const numberSamples = [
    { id: "0", label: "0", tex: "0", inN: true, inZ: true, inQ: true, inR: true, note: "0 adalah bilangan asli pertama (0 ∈ ℕ), otomatis ikut masuk ke ℤ, ℚ, dan ℝ." },
    { id: "7", label: "7", tex: "7", inN: true, inZ: true, inQ: true, inR: true, note: "7 adalah bilangan bulat positif (7 ∈ ℤ⁺ ⊂ ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ)." },
    { id: "-3", label: "-3", tex: "-3", inN: false, inZ: true, inQ: true, inR: true, note: "-3 bukan bilangan asli (-3 ∉ ℕ), tetapi menjadi saksi mengapa ℕ ⊊ ℤ." },
    { id: "half", label: "1/2", tex: "\\tfrac{1}{2}", inN: false, inZ: false, inQ: true, inR: true, note: "1/2 adalah rasio dua bilangan bulat (1/2 ∈ ℚ), saksi mengapa ℤ ⊊ ℚ." },
    { id: "sqrt2", label: "√2", tex: "\\sqrt{2}", inN: false, inZ: false, inQ: false, inR: true, note: "√2 tak dapat ditulis sebagai pecahan m/n (√2 ∉ ℚ), saksi mengapa ℚ ⊊ ℝ." },
    { id: "pi", label: "π", tex: "\\pi", inN: false, inZ: false, inQ: false, inR: true, note: "π ≈ 3,14159... adalah bilangan irasional yang hidup di garis kontinu ℝ." },
  ];
  const [pickedNum, setPickedNum] = useState(numberSamples[3]);

  const [bits, setBits] = useState<string[]>(["0", "1", "0"]);
  const [detectiveAnswer, setDetectiveAnswer] = useState<string | null>(null);

  async function solveChallenge(id: string, title: string) {
    const res = await recordChallengeSolved(gamification, id, 30);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      setToast({ id: Date.now(), xp: res.newlyEarnedXp, title: `${title} terselesaikan!` });
    }
  }

  return (
    <div className="space-y-10">
      {/* Eksperimen 1: Pemilah 4 Lapisan Bilangan */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
              Eksperimen 1 · Empat Lapisan Bilangan
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Uji Keanggotaan di <MathTex tex="\mathbb{N} \subsetneq \mathbb{Z} \subsetneq \mathbb{Q} \subsetneq \mathbb{R}" />
            </h2>
          </div>
          <span className="rounded-full px-3.5 py-1.5 text-xs font-semibold" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-secondary)" }}>
            Pilih bilangan di bawah
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {numberSamples.map((n) => {
            const active = pickedNum.id === n.id;
            return (
              <motion.button
                key={n.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setPickedNum(n)}
                className="rounded-2xl px-4 py-2.5 text-sm font-bold cursor-pointer transition-all"
                style={{
                  backgroundColor: active ? "var(--accent-primary)" : "var(--bg-canvas)",
                  color: active ? "#fff" : "var(--ink-primary)",
                  border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-hairline)"}`,
                }}
              >
                <MathTex tex={n.tex} />
              </motion.button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <svg viewBox="0 0 560 270" className="w-full h-auto">
              <rect x="14" y="14" width="532" height="242" rx="28" fill={pickedNum.inR ? "rgba(73,182,198,0.16)" : "transparent"} stroke="#49B6C6" strokeWidth={pickedNum.inR ? "3" : "1.5"} />
              <text x="34" y="42" fill="#49B6C6" fontSize="16" fontWeight="bold">ℝ (Real)</text>

              <rect x="44" y="52" width="472" height="186" rx="24" fill={pickedNum.inQ ? "rgba(235,193,99,0.16)" : "transparent"} stroke="#EBC163" strokeWidth={pickedNum.inQ ? "3" : "1.5"} />
              <text x="64" y="78" fill="#D99B26" fontSize="16" fontWeight="bold">ℚ (Rasional)</text>

              <rect x="78" y="88" width="404" height="132" rx="20" fill={pickedNum.inZ ? "rgba(104,184,138,0.18)" : "transparent"} stroke="#68B88A" strokeWidth={pickedNum.inZ ? "3" : "1.5"} />
              <text x="98" y="114" fill="#2E8B57" fontSize="16" fontWeight="bold">ℤ (Bulat)</text>

              <rect x="116" y="124" width="328" height="78" rx="16" fill={pickedNum.inN ? "rgba(240,100,73,0.22)" : "transparent"} stroke="#F06449" strokeWidth={pickedNum.inN ? "3" : "1.5"} />
              <text x="136" y="150" fill="#F06449" fontSize="16" fontWeight="bold">ℕ (Asli)</text>

              <circle
                cx={pickedNum.inN ? 280 : pickedNum.inZ ? 430 : pickedNum.inQ ? 485 : 515}
                cy={pickedNum.inN ? 168 : pickedNum.inZ ? 168 : pickedNum.inQ ? 168 : 168}
                r="22"
                fill="var(--accent-primary)"
              />
              <text
                x={pickedNum.inN ? 280 : pickedNum.inZ ? 430 : pickedNum.inQ ? 485 : 515}
                y="174"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="15"
                fontWeight="bold"
              >
                {pickedNum.label}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { sym: "\\mathbb{N}", ok: pickedNum.inN },
                { sym: "\\mathbb{Z}", ok: pickedNum.inZ },
                { sym: "\\mathbb{Q}", ok: pickedNum.inQ },
                { sym: "\\mathbb{R}", ok: pickedNum.inR },
              ].map((ring) => (
                <div
                  key={ring.sym}
                  className="rounded-xl p-3 text-center text-sm font-semibold"
                  style={{
                    backgroundColor: ring.ok
                      ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                      : "var(--bg-canvas)",
                    border: `1px solid ${ring.ok ? "var(--accent-secondary)" : "var(--border-hairline)"}`,
                    color: ring.ok ? "var(--accent-secondary)" : "var(--ink-muted)",
                  }}
                >
                  <MathTex tex={`${pickedNum.tex} ${ring.ok ? "\\in" : "\\notin"} ${ring.sym}`} />
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--ink-secondary)" }}>
              <RichMathText text={pickedNum.note} />
            </p>
          </div>
        </div>
      </section>

      {/* Eksperimen 2: Mesin Tenun Untai Biner B* */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
            Eksperimen 2 · Mesin Tenun Untai
          </span>
          <h2 className="font-display text-2xl font-bold mt-1">
            Rangkai Untai di <MathTex tex="\mathbb{B}^*" /> dan Amati <MathTex tex="\operatorname{len}(x)" />
          </h2>
          <p className="text-sm mt-1" style={{ color: "var(--ink-secondary)" }}>
            Klik <strong>0</strong> atau <strong>1</strong> untuk menenun untai berhingga. Kosongkan semuanya untuk melihat untai kosong <MathTex tex="\Lambda" /> berpanjang 0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBits((prev) => (prev.length < 12 ? [...prev, "0"] : prev))}
            className="rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            + Tambah 0
          </button>
          <button
            type="button"
            onClick={() => setBits((prev) => (prev.length < 12 ? [...prev, "1"] : prev))}
            className="rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
            style={{ backgroundColor: "var(--accent-secondary)" }}
          >
            + Tambah 1
          </button>
          <button
            type="button"
            onClick={() => setBits((prev) => prev.slice(0, -1))}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}
          >
            Hapus Terakhir
          </button>
          <button
            type="button"
            onClick={() => setBits([])}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
            style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}
          >
            <Trash2 className="h-3.5 w-3.5" /> Kosongkan ke Λ
          </button>
        </div>

        <div className="rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: "var(--ink-muted)" }}>
              Untai saat ini di 𝔹*
            </div>
            <div className="font-mono-code text-2xl sm:text-3xl font-bold mt-1" style={{ color: "var(--accent-primary)" }}>
              {bits.length === 0 ? "Λ (untai kosong)" : bits.join("")}
            </div>
          </div>
          <div className="rounded-xl px-4 py-2.5 text-sm font-semibold" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <MathTex tex={`\\operatorname{len}(x) = ${bits.length}`} />
          </div>
        </div>
      </section>

      {/* Eksperimen 3: Tantangan Detektif */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
          Tantangan Detektif (+30 Poin)
        </span>
        <h2 className="font-display text-2xl font-bold">
          Manakah yang Benar tentang Untai Kosong (<MathTex tex="\Lambda" />)?
        </h2>
        <div className="space-y-2.5">
          {[
            { id: "opt1", text: "Λ tidak termasuk anggota 𝔹* karena tidak memiliki huruf 0 atau 1.", ok: false },
            { id: "opt2", text: "Λ adalah anggota sah dari 𝔹* dengan panjang len(Λ) = 0, dan {Λ} ≠ ∅.", ok: true },
            { id: "opt3", text: "Λ sama persis dengan angka nol 0 dalam untai biner.", ok: false },
          ].map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setDetectiveAnswer(opt.id);
                if (opt.ok) solveChallenge("chal-imp-lambda", "Detektif Untai Kosong Λ");
              }}
              className="w-full text-left rounded-2xl p-4 text-sm transition-all cursor-pointer"
              style={{
                backgroundColor:
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                      : "color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface))"
                    : "var(--bg-canvas)",
                border: `1.5px solid ${
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "var(--accent-secondary)"
                      : "var(--accent-primary)"
                    : "var(--border-hairline)"
                }`,
              }}
            >
              <RichMathText text={opt.text} />
            </motion.button>
          ))}
        </div>
        {detectiveAnswer === "opt2" && (
          <div className="rounded-2xl p-4 text-sm flex items-start gap-2.5" style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, transparent)", color: "var(--accent-secondary)" }}>
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong>Tepat sekali!</strong> Untai kosong <MathTex tex="\Lambda" /> berpanjang 0, sedangkan untai <MathTex tex="0" /> berpanjang 1. Keduanya anggota <MathTex tex="\mathbb{B}^*" /> yang berbeda!
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/* =========================================================
   LABS FOR TOPIC 4: GABUNGAN DAN IRISAN
   ========================================================= */
function UnionsIntersectionsLabs() {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);

  const universe = ["a", "b", "c", "d", "0", "1"];
  const [setA, setSetA] = useState<string[]>(["a", "b", "c"]);
  const [setB, setSetB] = useState<string[]>(["b", "c", "d"]);

  // Family of 3 sets for ⋃A and ⋂A
  const [box1, setBox1] = useState<string[]>(["a", "b"]);
  const [box2, setBox2] = useState<string[]>(["a", "d", "e"]);
  const [box3, setBox3] = useState<string[]>(["a", "d"]);
  const [detectiveAnswer, setDetectiveAnswer] = useState<string | null>(null);

  const toggleIn = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  };

  const unionAB = universe.filter((x) => setA.includes(x) || setB.includes(x));
  const interAB = universe.filter((x) => setA.includes(x) && setB.includes(x));
  const diffAB = universe.filter((x) => setA.includes(x) && !setB.includes(x));
  const diffBA = universe.filter((x) => setB.includes(x) && !setA.includes(x));
  const isDisjoint = interAB.length === 0;

  const famUniverse = ["a", "b", "c", "d", "e"];
  const bigUnion = famUniverse.filter((x) => box1.includes(x) || box2.includes(x) || box3.includes(x));
  const bigInter = famUniverse.filter((x) => box1.includes(x) && box2.includes(x) && box3.includes(x));

  const fmtSet = (arr: string[]) => (arr.length === 0 ? "\\emptyset" : `\\{${arr.join(", ")}\\}`);

  async function solveChallenge(id: string, title: string) {
    const res = await recordChallengeSolved(gamification, id, 30);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      setToast({ id: Date.now(), xp: res.newlyEarnedXp, title: `${title} terselesaikan!` });
    }
  }

  return (
    <div className="space-y-10">
      {/* Eksperimen 1: Live Venn Playground */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
              Eksperimen 1 · Meja Venn Interaktif
            </span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Racik <MathTex tex="A \cup B" />, <MathTex tex="A \cap B" />, dan <MathTex tex="A \setminus B" />
            </h2>
          </div>
          {isDisjoint && (
            <span className="rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: "var(--accent-primary)" }}>
              Saling Lepas (A ∩ B = ∅)!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "#F06449" }}>
              Anggota Himpunan A
            </div>
            <div className="flex flex-wrap gap-2">
              {universe.map((item) => {
                const on = setA.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleIn(setSetA, item)}
                    className="rounded-xl px-3.5 py-1.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
                    style={{
                      backgroundColor: on ? "#F06449" : "var(--bg-surface)",
                      color: on ? "#fff" : "var(--ink-secondary)",
                      border: `1px solid ${on ? "#F06449" : "var(--border-hairline)"}`,
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: "#0f766e" }}>
              Anggota Himpunan B
            </div>
            <div className="flex flex-wrap gap-2">
              {universe.map((item) => {
                const on = setB.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleIn(setSetB, item)}
                    className="rounded-xl px-3.5 py-1.5 text-xs font-mono-code font-bold cursor-pointer transition-all"
                    style={{
                      backgroundColor: on ? "#0f766e" : "var(--bg-surface)",
                      color: on ? "#fff" : "var(--ink-secondary)",
                      border: `1px solid ${on ? "#0f766e" : "var(--border-hairline)"}`,
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Venn SVG */}
        <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
          <svg viewBox="0 0 560 220" className="w-full h-auto max-h-56">
            <circle cx={isDisjoint ? 175 : 215} cy="110" r="88" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="2.5" />
            <circle cx={isDisjoint ? 385 : 345} cy="110" r="88" fill="rgba(15,118,110,0.18)" stroke="#0f766e" strokeWidth="2.5" />
            <text x={isDisjoint ? 115 : 150} y="46" fill="#F06449" fontSize="14" fontWeight="bold">A \ B</text>
            <text x={isDisjoint ? 405 : 375} y="46" fill="#0f766e" fontSize="14" fontWeight="bold">B \ A</text>
            {!isDisjoint && <text x="280" y="46" textAnchor="middle" fill="#D99B26" fontSize="13" fontWeight="bold">A ∩ B</text>}

            <text x={isDisjoint ? 175 : 175} y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">
              {diffAB.length ? diffAB.join(", ") : "—"}
            </text>
            {!isDisjoint && (
              <text x="280" y="116" textAnchor="middle" fill="#D99B26" fontSize="18" fontWeight="bold">
                {interAB.join(", ")}
              </text>
            )}
            <text x={isDisjoint ? 385 : 385} y="116" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="bold">
              {diffBA.length ? diffBA.join(", ") : "—"}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Gabungan", tex: `A \\cup B = ${fmtSet(unionAB)}` },
            { label: "Irisan", tex: `A \\cap B = ${fmtSet(interAB)}` },
            { label: "Selisih A \\ B", tex: `A \\setminus B = ${fmtSet(diffAB)}` },
            { label: "Selisih B \\ A", tex: `B \\setminus A = ${fmtSet(diffBA)}` },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl p-3.5" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--ink-muted)" }}>
                {card.label}
              </div>
              <div className="mt-1.5 text-xs sm:text-sm overflow-x-auto">
                <MathTex tex={card.tex} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Eksperimen 2: Rak Keluarga Himpunan ⋃A dan ⋂A */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
            Eksperimen 2 · Operasi Keluarga Himpunan
          </span>
          <h2 className="font-display text-2xl font-bold mt-1">
            Uji <MathTex tex="\bigcup A" /> dan <MathTex tex="\bigcap A" /> atas Tiga Kotak
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {[
            { name: "B₁", items: box1, set: setBox1 },
            { name: "B₂", items: box2, set: setBox2 },
            { name: "B₃", items: box3, set: setBox3 },
          ].map((box) => (
            <div key={box.name} className="rounded-2xl p-4 space-y-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
              <div className="text-xs font-bold">Kotak {box.name} ∈ A</div>
              <div className="flex flex-wrap gap-1.5">
                {famUniverse.map((ch) => {
                  const on = box.items.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleIn(box.set, ch)}
                      className="rounded-lg px-2.5 py-1 text-xs font-mono-code font-bold cursor-pointer"
                      style={{
                        backgroundColor: on ? "var(--accent-secondary)" : "var(--bg-surface)",
                        color: on ? "#fff" : "var(--ink-secondary)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>Gabungan Besar (ada di minimal 1 kotak)</div>
            <div className="mt-1.5"><MathTex tex={`\\bigcup A = ${fmtSet(bigUnion)}`} /></div>
          </div>
          <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}>
            <div className="text-xs font-semibold" style={{ color: "var(--ink-muted)" }}>Irisan Besar (wajib ada di SEMUA 3 kotak)</div>
            <div className="mt-1.5"><MathTex tex={`\\bigcap A = ${fmtSet(bigInter)}`} /></div>
          </div>
        </div>
      </section>

      {/* Eksperimen 3: Tantangan Detektif */}
      <section className="paper-card rounded-3xl p-6 sm:p-8 space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-gold)" }}>
          Tantangan Detektif (+30 Poin)
        </span>
        <h2 className="font-display text-2xl font-bold">
          Jika <MathTex tex="A \subseteq B" />, apakah hasil <MathTex tex="A \cup B" /> dan <MathTex tex="A \cap B" />?
        </h2>
        <div className="space-y-2.5">
          {[
            { id: "a", text: "A ∪ B = B dan A ∩ B = A", ok: true },
            { id: "b", text: "A ∪ B = A dan A ∩ B = B", ok: false },
            { id: "c", text: "A ∪ B = B \\ A dan A ∩ B = ∅", ok: false },
          ].map((opt) => (
            <motion.button
              key={opt.id}
              type="button"
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                setDetectiveAnswer(opt.id);
                if (opt.ok) solveChallenge("chal-uni-subset", "Detektif Penyerapan Himpunan");
              }}
              className="w-full text-left rounded-2xl p-4 text-sm transition-all cursor-pointer"
              style={{
                backgroundColor:
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "color-mix(in srgb, var(--accent-secondary) 16%, var(--bg-surface))"
                      : "color-mix(in srgb, var(--accent-primary) 16%, var(--bg-surface))"
                    : "var(--bg-canvas)",
                border: `1.5px solid ${
                  detectiveAnswer === opt.id
                    ? opt.ok
                      ? "var(--accent-secondary)"
                      : "var(--accent-primary)"
                    : "var(--border-hairline)"
                }`,
              }}
            >
              <RichMathText text={opt.text} />
            </motion.button>
          ))}
        </div>
        {detectiveAnswer === "a" && (
          <div className="rounded-2xl p-4 text-sm flex items-start gap-2.5" style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, transparent)", color: "var(--accent-secondary)" }}>
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong>Brilian!</strong> Karena seluruh isi <MathTex tex="A" /> sudah berada di dalam <MathTex tex="B" />, menggabungkannya menghasilkan <MathTex tex="B" /> dan mengirisnya menyisakan <MathTex tex="A" />.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export function InteractiveLabFormat({ topic }: { topic: TopicContent }) {
  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-10">
      <header className="mb-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
          <Gamepad2 className="h-4 w-4" /> Ruang Main & Simulasi
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          {topic.title} — Coba Langsung
        </h1>
        <p className="text-base mt-3 max-w-3xl leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          <RichMathText text={topic.interactive.intro} />
        </p>
      </header>

      {topic.slug === "ekstensionalitas" ? (
        <ExtensionalityLabs />
      ) : topic.slug === "himpunan-penting" ? (
        <ImportantSetsLabs />
      ) : topic.slug === "gabungan-dan-irisan" ? (
        <UnionsIntersectionsLabs />
      ) : (
        <SubsetsLabs />
      )}
    </article>
  );
}
