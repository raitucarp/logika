"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAtomValue } from "jotai";
import {
  PiMagnifyingGlassPlusBold, PiMagnifyingGlassMinusBold,
  PiCrosshairBold, PiArrowsOutSimpleBold, PiArrowsInSimpleBold,
} from "react-icons/pi";
import { gamificationAtom } from "@/store/atoms";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, getLiveSections } from "@/data/catalog";
import { quadPath, SECTOR_ACCENT_VARS, type TreeEdge, type TreeHalo, type TreeNode } from "./skilltree/types";
import { appendLiveSector } from "./skilltree/build-live-sector";
import { appendLockedSector } from "./skilltree/build-locked-sector";
import { MedallionCenter } from "./skilltree/MedallionCenter";
import { NodeInspector } from "./skilltree/NodeInspector";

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

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(0.45, Math.min(1.65, Number((z + (e.deltaY < 0 ? 0.1 : -0.1)).toFixed(2)))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const { nodes, edges, halos, nodeMap, totalLiveFormats, completedCount } = useMemo(() => {
    const nodesList: TreeNode[] = [];
    const edgesList: TreeEdge[] = [];
    const halosList: TreeHalo[] = [];
    const sectorAngles = [-92, -32, 28, 88, 148, 208];
    const upcomingParts = OPENLOGIC_PARTS.slice(1, 13);

    sectorAngles.forEach((angle, sIdx) => {
      const accentVar = SECTOR_ACCENT_VARS[sIdx % SECTOR_ACCENT_VARS.length];
      const sec = liveSections[sIdx];
      if (sec) appendLiveSector(sec, sIdx, angle, accentVar, gamification.completedKeys, nodesList, edgesList, halosList);
      else appendLockedSector(upcomingParts.slice((sIdx - liveSections.length) * 3, (sIdx - liveSections.length) * 3 + 3), sIdx, angle, accentVar, nodesList, edgesList);
    });

    for (let i = 0; i < sectorAngles.length; i++) {
      const next = (i + 1) % sectorAngles.length;
      edgesList.push({ id: `e-ring-${i}-${next}`, from: `gw-${i}`, to: `gw-${next}`, curveOffset: 24, lit: false, locked: i >= liveSections.length && next >= liveSections.length, accentVar: "var(--border-strong)" });
    }

    const doneTotal = liveSections.reduce((acc, s) => acc + gamification.completedKeys.filter((k) => k.startsWith(`${s.id}:`)).length, 0);
    return { nodes: nodesList, edges: edgesList, halos: halosList, nodeMap: new Map(nodesList.map((n) => [n.id, n])), totalLiveFormats: liveSections.length * FORMAT_SEQUENCE.length, completedCount: doneTotal };
  }, [liveSections, gamification.completedKeys]);

  const activeNode = (hoveredId && nodeMap.get(hoveredId)) || (selectedId && nodeMap.get(selectedId)) || null;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl select-none border transition-all ${expanded ? "h-[82vh] min-h-[620px]" : "h-[580px] sm:h-[660px]"}`}
      style={{
        background: "radial-gradient(circle at 50% 48%, color-mix(in srgb, var(--accent-gold) 10%, var(--bg-surface)) 0%, var(--bg-canvas) 68%, color-mix(in srgb, var(--accent-secondary) 8%, var(--bg-canvas)) 100%)",
        borderColor: "var(--border-strong)",
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button, a")) return;
        setIsDragging(true);
        dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        setPan({ x: dragStart.current.panX + (e.clientX - dragStart.current.x), y: dragStart.current.panY + (e.clientY - dragStart.current.y) });
      }}
      onPointerUp={(e) => {
        if (!isDragging) return;
        setIsDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
    >
      <div className="absolute inset-0 pointer-events-none opacity-35" style={{ backgroundImage: "radial-gradient(var(--border-strong) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      <div className="absolute top-4 left-4 z-20 rounded-2xl px-4 py-2.5 backdrop-blur-md pointer-events-none shadow-sm" style={{ backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)", border: "1px solid var(--border-hairline)" }}>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>Konstelasi Kemahiran</div>
        <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: "var(--ink-secondary)" }}>
          <span className="font-bold" style={{ color: "var(--accent-secondary)" }}>{completedCount}/{totalLiveFormats}</span>
          <span>Simpul Tuntas · Geser & perbesar</span>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-2xl p-1.5 backdrop-blur-md shadow-sm" style={{ backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)", border: "1px solid var(--border-hairline)" }}>
        <button type="button" aria-label="Perbesar" onClick={() => setZoom((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"><PiMagnifyingGlassPlusBold className="h-4 w-4" /></button>
        <span className="text-[11px] font-mono-code px-1.5 min-w-[44px] text-center font-semibold">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Perkecil" onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.15).toFixed(2)))} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"><PiMagnifyingGlassMinusBold className="h-4 w-4" /></button>
        <button type="button" aria-label="Pusatkan ulang" onClick={() => { setPan({ x: 0, y: 0 }); setZoom(0.72); }} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer"><PiCrosshairBold className="h-4 w-4" /></button>
        <button type="button" aria-label="Ubah tinggi kanvas" onClick={() => setExpanded((v) => !v)} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer">{expanded ? <PiArrowsInSimpleBold className="h-4 w-4" /> : <PiArrowsOutSimpleBold className="h-4 w-4" />}</button>
      </div>

      <svg viewBox="-740 -680 1480 1360" className="w-full h-full" style={{ overflow: "visible" }}>
        <defs>
          <filter id="almanac-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="almanac-soft-halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="44" /></filter>
          <clipPath id="almanac-center-clip"><circle cx="0" cy="0" r="108" /></clipPath>
        </defs>
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {[138, 228, 335, 448, 575].map((r) => <circle key={r} cx="0" cy="0" r={r} fill="none" stroke="var(--border-strong)" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray={r === 575 || r === 228 ? "5 9" : undefined} />)}
          {halos.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={h.r} fill={h.accentVar} fillOpacity="0.11" filter="url(#almanac-soft-halo)" pointerEvents="none" />)}
          {edges.map((e) => {
            const a = nodeMap.get(e.from); const b = nodeMap.get(e.to);
            if (!a || !b) return null;
            return <path key={e.id} d={quadPath(a.x, a.y, b.x, b.y, e.curveOffset)} fill="none" stroke={e.lit ? e.accentVar : "var(--border-strong)"} strokeOpacity={e.lit ? 0.95 : e.locked ? 0.28 : 0.65} strokeWidth={e.lit ? 3.2 : e.locked ? 1.4 : 2} strokeDasharray={e.locked ? "5 6" : undefined} filter={e.lit ? "url(#almanac-glow)" : undefined} />;
          })}
          <MedallionCenter />
          {nodes.map((node) => {
            const active = hoveredId === node.id || selectedId === node.id;
            const r = (node.tier === "keystone" ? 28 : node.tier === "notable" ? 19 : node.tier === "gateway" ? 13 : node.tier === "locked" ? 10.5 : 11.5) + (active ? 2.5 : 0);
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`} onMouseEnter={() => setHoveredId(node.id)} onMouseLeave={() => setHoveredId((p) => (p === node.id ? null : p))} onClick={(e) => { e.stopPropagation(); setSelectedId(node.id); }} style={{ cursor: "pointer" }}>
                {(node.tier === "keystone" || node.tier === "notable") && <circle r={r + 6.5} fill="none" stroke={node.completed || active ? node.accentVar : "var(--border-strong)"} strokeOpacity={node.completed || active ? 0.9 : 0.5} strokeWidth={node.tier === "keystone" ? 2 : 1.4} strokeDasharray={node.tier === "keystone" ? "5 4" : undefined} />}
                <circle r={r} fill={node.completed ? node.accentVar : node.unlocked ? "var(--bg-surface)" : "var(--bg-elevated)"} stroke={node.completed || active ? node.accentVar : node.unlocked ? "var(--border-strong)" : "var(--border-hairline)"} strokeWidth={active ? 3 : node.tier === "keystone" ? 2.6 : 1.8} filter={node.completed || active ? "url(#almanac-glow)" : undefined} />
                <circle r={r * 0.42} fill={node.completed ? "var(--bg-surface)" : node.unlocked ? node.accentVar : "var(--ink-muted)"} opacity={node.completed ? 0.95 : node.unlocked ? 0.78 : 0.35} />
                {node.tier === "keystone" && (
                  <g transform="translate(0, 46)">
                    <rect x="-86" y="-13" width="172" height="25" rx="12.5" fill="var(--bg-surface)" stroke={node.completed || active ? node.accentVar : "var(--border-strong)"} strokeWidth="1.2" />
                    <text x="0" y="3.5" textAnchor="middle" fill="var(--ink-primary)" fontSize="11.5" fontWeight="700">{node.title.length > 24 ? `${node.title.slice(0, 22)}…` : node.title}</text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <NodeInspector activeNode={activeNode} />
    </div>
  );
}
