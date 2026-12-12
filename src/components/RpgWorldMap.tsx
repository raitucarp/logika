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
import pagesCopy from "@/data/copy/pages.json";
import { gamificationAtom } from "@/store/atoms";
import { MapMarkersLayer } from "./map/MapMarkersLayer";
import { RealmDetailPanel } from "./map/RealmDetailPanel";
import { worldMap as s } from "./RpgWorldMap.styles";

const m = pagesCopy.peta.map;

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

  const zoomIn = () => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)));
  const zoomOut = () => setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)));
  const reset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className={s.layout()}>
      <div className={s.frame()}>
        <div className={s.toolbar()}>
          <div className="flex items-center gap-2">
            <GiCompass className="h-4 w-4 text-primary" />
            <span className="font-display text-sm font-bold">{m.title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={zoomIn} className={s.toolButton()} aria-label={m.zoomInAria}>
              <PiMagnifyingGlassPlusDuotone className="h-4 w-4" />
            </button>
            <button type="button" onClick={zoomOut} className={s.toolButton()} aria-label={m.zoomOutAria}>
              <PiMagnifyingGlassMinusDuotone className="h-4 w-4" />
            </button>
            <button type="button" onClick={reset} className={s.toolButton()} aria-label={m.resetAria}>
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
          className={s.viewport({ dragging })}
        >
          <div className={s.tint()} />
          <div className={s.stage()} style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
            <MapMarkersLayer selectedPart={selectedPart} onSelect={setSelectedPart} />
          </div>
          <div className={s.legend()}>
            <span className={s.legendItem({ live: true })}>
              <span className={s.legendDot({ live: true })} /> {m.legendLive}
            </span>
            <span className={s.legendItem({ live: false })}>
              <span className={s.legendDot({ live: false })} /> {m.legendLocked}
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
