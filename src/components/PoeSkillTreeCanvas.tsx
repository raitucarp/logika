"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAtomValue } from "jotai";
import { motion, AnimatePresence } from "framer-motion";
import {
  PiMagnifyingGlassPlusBold,
  PiMagnifyingGlassMinusBold,
  PiCrosshairBold,
  PiArrowRightBold,
  PiCheckCircleFill,
  PiLockSimpleBold,
  PiArrowsOutSimpleBold,
  PiArrowsInSimpleBold,
} from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { gamificationAtom } from "@/store/atoms";
import {
  FORMAT_SEQUENCE,
  OPENLOGIC_PARTS,
  getLiveSections,
  getSectionUrl,
} from "@/data/catalog";

type NodeTier = "gateway" | "keystone" | "notable" | "small" | "locked";

interface TreeNode {
  id: string;
  x: number;
  y: number;
  tier: NodeTier;
  title: string;
  subtitle: string;
  description: string;
  xp?: number;
  href?: string;
  completed: boolean;
  unlocked: boolean;
  accentVar: string;
}

interface TreeEdge {
  id: string;
  from: string;
  to: string;
  curveOffset: number;
  lit: boolean;
  locked: boolean;
  accentVar: string;
}

const PATHWAY_GROUPS = [
  { key: "masuk", label: "Pintu Masuk", slugs: ["landing", "interaktif", "rakit", "animasi"] },
  { key: "kisah", label: "Kisah & Nada", slugs: ["cerpen", "fabel", "puisi", "lagu"] },
  { key: "renung", label: "Obrolan & Renungan", slugs: ["sokrates", "utas", "ayat", "imajinasi"] },
  { key: "rujuk", label: "Ringkasan & Rujukan", slugs: ["aforisme", "kesadaran", "faq", "pelajari"] },
];

const SECTOR_ACCENT_VARS = [
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--accent-gold)",
  "var(--accent-primary)",
  "var(--accent-secondary)",
  "var(--accent-gold)",
];

function polar(r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
}

function quadPath(x1: number, y1: number, x2: number, y2: number, curveOffset: number) {
  if (Math.abs(curveOffset) < 0.5) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function PoeSkillTreeCanvas() {
  const gamification = useAtomValue(gamificationAtom);
  const liveSections = useMemo(() => getLiveSections(), []);
  const containerRef = useRef<HTMLDivElement>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.72);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const { nodes, edges, halos, nodeMap, totalLiveFormats, completedCount } = useMemo(() => {
    const nodesList: TreeNode[] = [];
    const edgesList: TreeEdge[] = [];
    const halosList: { x: number; y: number; r: number; accentVar: string }[] = [];
    const formatMap = new Map(FORMAT_SEQUENCE.map((f) => [f.slug, f]));

    // Organic asymmetric radial angles (graceful botanical-astrolabe rhythm, not stiff)
    const sectorAngles = [-92, -32, 28, 88, 148, 208];
    const upcomingParts = OPENLOGIC_PARTS.slice(1, 13);

    sectorAngles.forEach((baseAngle, sIdx) => {
      const accentVar = SECTOR_ACCENT_VARS[sIdx % SECTOR_ACCENT_VARS.length];
      const sec = liveSections[sIdx];
      const gwPos = polar(138, baseAngle);
      const gwId = `gw-${sIdx}`;

      if (sec) {
        const doneKeys = gamification.completedKeys.filter((k) => k.startsWith(`${sec.id}:`));
        const secDone = doneKeys.length;
        const secAllDone = secDone >= FORMAT_SEQUENCE.length;

        nodesList.push({
          id: gwId,
          x: gwPos.x,
          y: gwPos.y,
          tier: "gateway",
          title: `Gerbang ${sIdx + 1}: ${sec.shortTitle}`,
          subtitle: sec.questName,
          description: `${secDone} dari ${FORMAT_SEQUENCE.length} simpul telah tuntas pada cabang ini.`,
          href: getSectionUrl(sec),
          completed: secDone > 0,
          unlocked: true,
          accentVar,
        });

        // Gently curved stepping stone node
        const midPos = polar(228, baseAngle + (sIdx % 2 === 0 ? -4 : 4));
        const midId = `mid-${sec.id}`;
        nodesList.push({
          id: midId,
          x: midPos.x,
          y: midPos.y,
          tier: "small",
          title: `Lintasan ${sec.shortTitle}`,
          subtitle: "Jalur Penghubung Topik",
          description: "Buka halaman induk topik untuk melihat seluruh 16 sudut pandang belajar.",
          href: getSectionUrl(sec),
          completed: secDone > 0,
          unlocked: true,
          accentVar,
        });
        edgesList.push({
          id: `e-${gwId}-${midId}`,
          from: gwId,
          to: midId,
          curveOffset: sIdx % 2 === 0 ? 16 : -16,
          lit: secDone > 0,
          locked: false,
          accentVar,
        });

        // Topic Keystone (Ornate Almanac Seal)
        const ksPos = polar(335, baseAngle);
        const ksId = `ks-${sec.id}`;
        halosList.push({ x: ksPos.x, y: ksPos.y, r: 155, accentVar });

        nodesList.push({
          id: ksId,
          x: ksPos.x,
          y: ksPos.y,
          tier: "keystone",
          title: sec.title,
          subtitle: `${sec.questName} · ${secDone}/${FORMAT_SEQUENCE.length} Tuntas`,
          description: sec.summary,
          xp: sec.estimatedTotalXp,
          href: getSectionUrl(sec),
          completed: secAllDone,
          unlocked: true,
          accentVar,
        });
        edgesList.push({
          id: `e-${midId}-${ksId}`,
          from: midId,
          to: ksId,
          curveOffset: sIdx % 2 === 0 ? -14 : 14,
          lit: secDone > 0,
          locked: false,
          accentVar,
        });

        // 4 Graceful Curved Petal Clusters (4 Notables + 16 Format Nodes)
        const groupOffsets = [-24, -8, 8, 24];
        PATHWAY_GROUPS.forEach((grp, gIdx) => {
          const gAngle = baseAngle + groupOffsets[gIdx];
          const notableRadius = gIdx === 1 || gIdx === 2 ? 452 : 436;
          const notablePos = polar(notableRadius, gAngle);
          const notableId = `not-${sec.id}-${grp.key}`;
          const grpDoneCount = grp.slugs.filter((slug) =>
            gamification.completedKeys.includes(`${sec.id}:${slug}`)
          ).length;
          const grpAllDone = grpDoneCount === grp.slugs.length;

          nodesList.push({
            id: notableId,
            x: notablePos.x,
            y: notablePos.y,
            tier: "notable",
            title: `${grp.label} · ${sec.shortTitle}`,
            subtitle: `${grpDoneCount}/${grp.slugs.length} Simpul Tuntas`,
            description: `Kumpulan 4 format dalam jalur ${grp.label.toLowerCase()} untuk topik ${sec.title}.`,
            href: getSectionUrl(sec, grp.slugs[0] as (typeof FORMAT_SEQUENCE)[number]["slug"]),
            completed: grpAllDone,
            unlocked: true,
            accentVar,
          });
          edgesList.push({
            id: `e-${ksId}-${notableId}`,
            from: ksId,
            to: notableId,
            curveOffset: gIdx < 2 ? -22 : 22,
            lit: grpDoneCount > 0,
            locked: false,
            accentVar,
          });

          // Curved orbital arc of 4 small format nodes
          const subAngles = [-5.8, -1.9, 1.9, 5.8];
          const subRadii = [536, 582, 582, 536];
          let prevFmtId: string | null = null;

          grp.slugs.forEach((slug, fIdx) => {
            const fmt = formatMap.get(slug as (typeof FORMAT_SEQUENCE)[number]["slug"])!;
            const fPos = polar(subRadii[fIdx], gAngle + subAngles[fIdx]);
            const fId = `fmt-${sec.id}-${fmt.slug}`;
            const isDone = gamification.completedKeys.includes(`${sec.id}:${fmt.slug}`);

            nodesList.push({
              id: fId,
              x: fPos.x,
              y: fPos.y,
              tier: "small",
              title: `${String(fmt.index).padStart(2, "0")}. ${fmt.title}`,
              subtitle: `${sec.title} · +${fmt.xp} Poin`,
              description: fmt.description,
              xp: fmt.xp,
              href: getSectionUrl(sec, fmt.slug),
              completed: isDone,
              unlocked: true,
              accentVar,
            });

            if (fIdx === 0 || fIdx === 3) {
              edgesList.push({
                id: `e-${notableId}-${fId}`,
                from: notableId,
                to: fId,
                curveOffset: fIdx === 0 ? -15 : 15,
                lit: isDone,
                locked: false,
                accentVar,
              });
            }
            if (prevFmtId) {
              const prevDone = gamification.completedKeys.includes(
                `${sec.id}:${grp.slugs[fIdx - 1]}`
              );
              edgesList.push({
                id: `e-${prevFmtId}-${fId}`,
                from: prevFmtId,
                to: fId,
                curveOffset: 10,
                lit: isDone && prevDone,
                locked: false,
                accentVar,
              });
            }
            prevFmtId = fId;
          });
        });
      } else {
        // Upcoming Misty Sectors (Wilayah Berkabut) — soft dashed cartographic arcs
        const lockedIndex = sIdx - liveSections.length;
        const partSlice = upcomingParts.slice(lockedIndex * 3, lockedIndex * 3 + 3);
        const leadPart = partSlice[0];

        nodesList.push({
          id: gwId,
          x: gwPos.x,
          y: gwPos.y,
          tier: "locked",
          title: leadPart ? `Gerbang ${leadPart.realmName}` : "Wilayah Berkabut",
          subtitle: "Segera Terbuka",
          description: leadPart
            ? `${leadPart.title} — akan terbuka pada tahap perluasan berikutnya.`
            : "Cabang lanjutan perjalanan logika.",
          completed: false,
          unlocked: false,
          accentVar,
        });

        const ksPos = polar(325, baseAngle);
        const ksId = `locked-ks-${sIdx}`;
        nodesList.push({
          id: ksId,
          x: ksPos.x,
          y: ksPos.y,
          tier: "locked",
          title: leadPart ? leadPart.title : "Wilayah Lanjutan",
          subtitle: "Wilayah Berkabut · Segera Hadir",
          description: leadPart?.description ?? "Segera hadir dalam pembaruan bertahap.",
          completed: false,
          unlocked: false,
          accentVar,
        });
        edgesList.push({
          id: `e-${gwId}-${ksId}`,
          from: gwId,
          to: ksId,
          curveOffset: 14,
          lit: false,
          locked: true,
          accentVar,
        });

        [-20, 0, 20].forEach((offset, pIdx) => {
          const pPart = partSlice[pIdx];
          const pPos = polar(448, baseAngle + offset);
          const pId = `locked-not-${sIdx}-${pIdx}`;
          nodesList.push({
            id: pId,
            x: pPos.x,
            y: pPos.y,
            tier: "locked",
            title: pPart ? pPart.title : "Cabang Berkabut",
            subtitle: pPart ? pPart.realmName : "Segera Hadir",
            description: pPart?.description ?? "Belum dibuka.",
            completed: false,
            unlocked: false,
            accentVar,
          });
          edgesList.push({
            id: `e-${ksId}-${pId}`,
            from: ksId,
            to: pId,
            curveOffset: offset === 0 ? 0 : offset < 0 ? -18 : 18,
            lit: false,
            locked: true,
            accentVar,
          });

          [-6, 0, 6].forEach((subOff, kIdx) => {
            const spPos = polar(542 + (kIdx === 1 ? 26 : 0), baseAngle + offset + subOff);
            const spId = `locked-sm-${sIdx}-${pIdx}-${kIdx}`;
            nodesList.push({
              id: spId,
              x: spPos.x,
              y: spPos.y,
              tier: "locked",
              title: pPart ? `${pPart.title} · Simpul ${kIdx + 1}` : "Simpul Berkabut",
              subtitle: "Terkunci",
              description: "Akan terbuka otomatis saat bab terkait dirilis.",
              completed: false,
              unlocked: false,
              accentVar,
            });
            edgesList.push({
              id: `e-${pId}-${spId}`,
              from: pId,
              to: spId,
              curveOffset: subOff * 1.5,
              lit: false,
              locked: true,
              accentVar,
            });
          });
        });
      }
    });

    // Graceful inner orbital ring connecting all 6 gateways
    for (let i = 0; i < sectorAngles.length; i++) {
      const next = (i + 1) % sectorAngles.length;
      edgesList.push({
        id: `e-ring-${i}-${next}`,
        from: `gw-${i}`,
        to: `gw-${next}`,
        curveOffset: 24,
        lit: false,
        locked: i >= liveSections.length && next >= liveSections.length,
        accentVar: "var(--border-strong)",
      });
    }

    const map = new Map(nodesList.map((n) => [n.id, n]));
    const totalFormats = liveSections.length * FORMAT_SEQUENCE.length;
    const doneTotal = liveSections.reduce(
      (acc, sec) =>
        acc + gamification.completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length,
      0
    );

    return {
      nodes: nodesList,
      edges: edgesList,
      halos: halosList,
      nodeMap: map,
      totalLiveFormats: totalFormats,
      completedCount: doneTotal,
    };
  }, [liveSections, gamification.completedKeys]);

  const activeNode =
    (hoveredId && nodeMap.get(hoveredId)) || (selectedId && nodeMap.get(selectedId)) || null;

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({ x: dragStart.current.panX + dx, y: dragStart.current.panY + dy });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  }

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.max(0.45, Math.min(1.65, Number((z + delta).toFixed(2)))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl select-none border transition-all ${
        expanded ? "h-[82vh] min-h-[620px]" : "h-[580px] sm:h-[660px]"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--accent-gold) 10%, var(--bg-surface)) 0%, var(--bg-canvas) 68%, color-mix(in srgb, var(--accent-secondary) 8%, var(--bg-canvas)) 100%)",
        borderColor: "var(--border-strong)",
        boxShadow: "inset 0 0 60px color-mix(in srgb, var(--ink-primary) 5%, transparent)",
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Subtle Almanac Dot Pattern Background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(var(--border-strong) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Top-Left Almanac Progress Pill */}
      <div
        className="absolute top-4 left-4 z-20 rounded-2xl px-4 py-2.5 backdrop-blur-md pointer-events-none shadow-sm"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <div
          className="text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: "var(--accent-primary)" }}
        >
          Konstelasi Kemahiran
        </div>
        <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: "var(--ink-secondary)" }}>
          <span className="font-bold" style={{ color: "var(--accent-secondary)" }}>
            {completedCount}/{totalLiveFormats}
          </span>
          <span>Simpul Tuntas · Geser & perbesar</span>
        </div>
      </div>

      {/* Top-Right Theme-Matched Zoom & Reset Controls */}
      <div
        className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-2xl p-1.5 backdrop-blur-md shadow-sm"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
          border: "1px solid var(--border-hairline)",
        }}
      >
        <button
          type="button"
          aria-label="Perbesar"
          onClick={() => setZoom((z) => Math.min(1.65, Number((z + 0.15).toFixed(2))))}
          className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"
          style={{ color: "var(--ink-primary)" }}
        >
          <PiMagnifyingGlassPlusBold className="h-4 w-4" />
        </button>
        <span
          className="text-[11px] font-mono-code px-1.5 min-w-[44px] text-center font-semibold"
          style={{ color: "var(--ink-secondary)" }}
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          aria-label="Perkecil"
          onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.15).toFixed(2))))}
          className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"
          style={{ color: "var(--ink-primary)" }}
        >
          <PiMagnifyingGlassMinusBold className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Pusatkan ulang"
          onClick={() => {
            setPan({ x: 0, y: 0 });
            setZoom(0.72);
          }}
          className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"
          style={{ color: "var(--ink-primary)" }}
        >
          <PiCrosshairBold className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Ubah tinggi kanvas"
          onClick={() => setExpanded((v) => !v)}
          className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"
          style={{ color: "var(--ink-primary)" }}
        >
          {expanded ? (
            <PiArrowsInSimpleBold className="h-4 w-4" />
          ) : (
            <PiArrowsOutSimpleBold className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Interactive Radial Constellation SVG (100% Site-Theme Adaptive!) */}
      <svg viewBox="-740 -680 1480 1360" className="w-full h-full" style={{ overflow: "visible" }}>
        <defs>
          <filter id="almanac-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="almanac-soft-halo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="44" />
          </filter>
          <clipPath id="almanac-center-clip">
            <circle cx="0" cy="0" r="108" />
          </clipPath>
        </defs>

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Delicate Celestial Astrolabe Rings */}
          {[138, 228, 335, 448, 575].map((r) => (
            <circle
              key={r}
              cx="0"
              cy="0"
              r={r}
              fill="none"
              stroke="var(--border-strong)"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeDasharray={r === 575 || r === 228 ? "5 9" : undefined}
            />
          ))}

          {/* Soft Watercolor Cluster Halos */}
          {halos.map((h, idx) => (
            <circle
              key={idx}
              cx={h.x}
              cy={h.y}
              r={h.r}
              fill={h.accentVar}
              fillOpacity="0.11"
              filter="url(#almanac-soft-halo)"
              pointerEvents="none"
            />
          ))}

          {/* Flowing Curved Connecting Arcs */}
          {edges.map((edge) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const d = quadPath(a.x, a.y, b.x, b.y, edge.curveOffset);
            return (
              <path
                key={edge.id}
                d={d}
                fill="none"
                stroke={edge.lit ? edge.accentVar : "var(--border-strong)"}
                strokeOpacity={edge.lit ? 0.95 : edge.locked ? 0.28 : 0.65}
                strokeWidth={edge.lit ? 3.2 : edge.locked ? 1.4 : 2}
                strokeDasharray={edge.locked ? "5 6" : undefined}
                filter={edge.lit ? "url(#almanac-glow)" : undefined}
                className="transition-all duration-300"
              />
            );
          })}

          {/* Central Editorial Almanac Medallion (Harmonious with Light & Dark Palettes!) */}
          <g>
            {/* Outer Compass Ring */}
            <circle
              cx="0"
              cy="0"
              r="126"
              fill="var(--bg-surface)"
              stroke="var(--accent-gold)"
              strokeWidth="3"
            />
            <circle
              cx="0"
              cy="0"
              r="118"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />

            {/* Warm Editorial Hero Artwork inside Circular Seal */}
            <image
              href="/images/site/part-sfr-hero.webp"
              x="-108"
              y="-108"
              width="216"
              height="216"
              clipPath="url(#almanac-center-clip)"
              preserveAspectRatio="xMidYMid slice"
            />
            <circle
              cx="0"
              cy="0"
              r="108"
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
              strokeOpacity="0.85"
            />

            {/* 12 Subtle Almanac Rim Studs */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const p = polar(122, deg);
              return (
                <circle
                  key={deg}
                  cx={p.x}
                  cy={p.y}
                  r={deg % 60 === 0 ? 4.5 : 2.2}
                  fill={deg % 60 === 0 ? "var(--accent-gold)" : "var(--border-strong)"}
                />
              );
            })}

            {/* Center Seal Label */}
            <rect
              x="-60"
              y="72"
              width="120"
              height="24"
              rx="12"
              fill="var(--bg-surface)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="88"
              textAnchor="middle"
              fill="var(--ink-primary)"
              fontSize="11"
              fontWeight="700"
              letterSpacing="1.6"
            >
              INTI NALAR
            </text>
          </g>

          {/* All Radial Constellation Nodes */}
          {nodes.map((node) => {
            const isHovered = hoveredId === node.id;
            const isSelected = selectedId === node.id;
            const baseR =
              node.tier === "keystone"
                ? 28
                : node.tier === "notable"
                ? 19
                : node.tier === "gateway"
                ? 13
                : node.tier === "locked"
                ? 10.5
                : 11.5;
            const r = isHovered || isSelected ? baseR + 2.5 : baseR;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(node.id);
                }}
                style={{ cursor: "pointer" }}
              >
                {/* Decorative Halo Ring for Keystone & Notable */}
                {(node.tier === "keystone" || node.tier === "notable") && (
                  <circle
                    r={r + 6.5}
                    fill="none"
                    stroke={node.completed || isHovered || isSelected ? node.accentVar : "var(--border-strong)"}
                    strokeOpacity={node.completed || isHovered ? 0.9 : 0.5}
                    strokeWidth={node.tier === "keystone" ? 2 : 1.4}
                    strokeDasharray={node.tier === "keystone" ? "5 4" : undefined}
                    className="transition-all duration-200"
                  />
                )}

                {/* Node Socket Body (Editorial Paper Surface + Accent Ink) */}
                <circle
                  r={r}
                  fill={
                    node.completed
                      ? node.accentVar
                      : node.unlocked
                      ? "var(--bg-surface)"
                      : "var(--bg-elevated)"
                  }
                  stroke={
                    node.completed || isHovered || isSelected
                      ? node.accentVar
                      : node.unlocked
                      ? "var(--border-strong)"
                      : "var(--border-hairline)"
                  }
                  strokeWidth={isHovered || isSelected ? 3 : node.tier === "keystone" ? 2.6 : 1.8}
                  filter={node.completed || isHovered ? "url(#almanac-glow)" : undefined}
                  className="transition-all duration-200"
                />

                {/* Inner Core Dot */}
                <circle
                  r={r * 0.42}
                  fill={
                    node.completed
                      ? "var(--bg-surface)"
                      : node.unlocked
                      ? node.accentVar
                      : "var(--ink-muted)"
                  }
                  opacity={node.completed ? 0.95 : node.unlocked ? 0.78 : 0.35}
                />

                {/* Keystone Topic Caption Pill */}
                {node.tier === "keystone" && (
                  <g transform="translate(0, 46)">
                    <rect
                      x="-86"
                      y="-13"
                      width="172"
                      height="25"
                      rx="12.5"
                      fill="var(--bg-surface)"
                      stroke={node.completed || isHovered ? node.accentVar : "var(--border-strong)"}
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill="var(--ink-primary)"
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {node.title.length > 24 ? `${node.title.slice(0, 22)}…` : node.title}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-Left Theme-Adaptive Legend */}
      <div
        className="hidden sm:flex absolute bottom-4 left-4 z-20 items-center gap-4 rounded-2xl px-4 py-2 text-[11px] backdrop-blur-md shadow-sm"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
          border: "1px solid var(--border-hairline)",
          color: "var(--ink-secondary)",
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: "var(--accent-primary)" }}
          />
          Tuntas
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-full border-2"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-strong)",
            }}
          />
          Siap Dijelajahi
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-3 w-3 rounded-full border border-dashed"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--ink-muted)",
            }}
          />
          Wilayah Berkabut
        </span>
      </div>

      {/* Bottom-Right Smooth Editorial Inspector Tooltip */}
      <AnimatePresence>
        {activeNode && (
          <motion.div
            key={activeNode.id}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="paper-card absolute bottom-4 right-4 z-30 w-[290px] sm:w-[340px] rounded-2xl p-4 shadow-xl"
            style={{
              borderColor: activeNode.completed ? activeNode.accentVar : "var(--border-strong)",
            }}
          >
            <div
              className="flex items-center justify-between gap-2 pb-2 border-b"
              style={{ borderColor: "var(--border-hairline)" }}
            >
              <span
                className="text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: activeNode.unlocked ? activeNode.accentVar : "var(--ink-muted)" }}
              >
                {activeNode.tier === "keystone"
                  ? "Simpul Mahkota Topik"
                  : activeNode.tier === "notable"
                  ? "Simpul Jalur Utama"
                  : activeNode.tier === "gateway"
                  ? "Gerbang Awal"
                  : activeNode.tier === "locked"
                  ? "Wilayah Berkabut"
                  : "Simpul Kemahiran"}
              </span>
              {activeNode.completed ? (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-bold"
                  style={{ color: "var(--accent-secondary)" }}
                >
                  <PiCheckCircleFill className="h-3.5 w-3.5" /> Tuntas
                </span>
              ) : !activeNode.unlocked ? (
                <span
                  className="inline-flex items-center gap-1 text-[11px]"
                  style={{ color: "var(--ink-muted)" }}
                >
                  <PiLockSimpleBold className="h-3.5 w-3.5" /> Terkunci
                </span>
              ) : activeNode.xp ? (
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-bold"
                  style={{ color: "var(--accent-gold)" }}
                >
                  <GiSparkles className="h-3 w-3" /> +{activeNode.xp} Poin
                </span>
              ) : null}
            </div>

            <h3 className="font-display text-lg font-bold mt-2 leading-snug">
              {activeNode.title}
            </h3>
            <div className="text-[11px] font-medium mt-0.5" style={{ color: "var(--accent-secondary)" }}>
              {activeNode.subtitle}
            </div>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {activeNode.description}
            </p>

            {activeNode.href && activeNode.unlocked && (
              <div className="mt-3.5 flex justify-end">
                <Link
                  href={activeNode.href}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-[1.03]"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                >
                  Masuki Simpul <PiArrowRightBold className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
