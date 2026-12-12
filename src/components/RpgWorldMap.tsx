"use client";

import React, { useEffect, useState, useRef } from "react";
import { useAtomValue } from "jotai";
import { GiCompass } from "react-icons/gi";
import {
  PiMagnifyingGlassPlusDuotone,
  PiMagnifyingGlassMinusDuotone,
  PiArrowsCounterClockwiseBold,
} from "react-icons/pi";
import { OPENLOGIC_PARTS, type PartNode } from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";
import { MapMarkersLayer } from "./map/MapMarkersLayer";
import { RealmDetailPanel } from "./map/RealmDetailPanel";

export function RpgWorldMap() {
  const gamification = useAtomValue(gamificationAtom);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const [selectedPart, setSelectedPart] = useState<PartNode>(OPENLOGIC_PARTS[0]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.max(0.9, Math.min(1.6, +(z + delta).toFixed(2))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    setPan({
      x: Math.max(-220, Math.min(220, dragStart.current.panX + (e.clientX - dragStart.current.x))),
      y: Math.max(-140, Math.min(140, dragStart.current.panY + (e.clientY - dragStart.current.y))),
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 paper-card rounded-3xl overflow-hidden relative select-none">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-surface)" }}>
          <div className="flex items-center gap-2">
            <GiCompass className="h-4 w-4" style={{ color: "var(--accent-primary)" }} />
            <span className="font-display font-bold text-sm">Peta Benua Nalar</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))} className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer" style={{ borderColor: "var(--border-hairline)" }} aria-label="Perbesar peta">
              <PiMagnifyingGlassPlusDuotone className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)))} className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer" style={{ borderColor: "var(--border-hairline)" }} aria-label="Perkecil peta">
              <PiMagnifyingGlassMinusDuotone className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="rounded-lg border p-1.5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer" style={{ borderColor: "var(--border-hairline)" }} aria-label="Reset posisi peta">
              <PiArrowsCounterClockwiseBold className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => setDragging(false)}
          className={`relative h-[460px] sm:h-[540px] w-full overflow-hidden ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ backgroundColor: "var(--bg-elevated)", backgroundImage: "url('/images/site/world-map-parchment.webp')", backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 22% 64%, rgba(200, 90, 50, 0.12), color-mix(in srgb, var(--bg-canvas) 54%, transparent))" }} />
          <div className="absolute inset-4 transition-transform duration-150 ease-out" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "center center" }}>
            <MapMarkersLayer selectedPart={selectedPart} onSelect={setSelectedPart} />
          </div>
          <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-full px-3.5 py-1.5 text-[11px] backdrop-blur-md" style={{ backgroundColor: "color-mix(in srgb, var(--bg-surface) 90%, transparent)", border: "1px solid var(--border-hairline)" }}>
            <span className="flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--accent-primary)" }} /> Gerbang Terbuka
            </span>
            <span className="flex items-center gap-1.5" style={{ color: "var(--ink-muted)" }}>
              <span className="h-2.5 w-2.5 rounded-full border" style={{ borderColor: "var(--border-strong)" }} /> Wilayah Berkabut
            </span>
          </div>
        </div>
      </div>

      <RealmDetailPanel
        selectedPart={selectedPart}
        completedKeys={gamification.completedKeys}
        onSelectPart={setSelectedPart}
      />
    </div>
  );
}
