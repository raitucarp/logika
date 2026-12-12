"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAtomValue } from "jotai";
import { gamificationAtom } from "@/store/atoms";
import { getLiveSections } from "@/data/catalog";
import { buildSkillTreeGraph } from "./skilltree/build-graph";
import { NodeInspector } from "./skilltree/NodeInspector";
import { TreeNodesLayer } from "./skilltree/TreeNodesLayer";
import { TreeToolbar } from "./skilltree/TreeToolbar";
import { skillCanvas as s } from "./PoeSkillTreeCanvas.styles";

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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedId(null);
        setHoveredId(null);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const { nodes, edges, halos, nodeMap, totalLiveFormats, completedCount } = useMemo(
    () => buildSkillTreeGraph(liveSections, gamification.completedKeys),
    [liveSections, gamification.completedKeys]
  );

  const activeNode = (hoveredId && nodeMap.get(hoveredId)) || (selectedId && nodeMap.get(selectedId)) || null;
  const clearSelection = () => {
    setSelectedId(null);
    setHoveredId(null);
  };

  return (
    <div
      ref={containerRef}
      className={s.root({ expanded, dragging: isDragging })}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button, a, [role='button']")) return;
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
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("[role='button'], button, a")) clearSelection();
      }}
    >
      <div className={s.dots()} />

      <TreeToolbar
        completedCount={completedCount}
        totalLiveFormats={totalLiveFormats}
        zoom={zoom}
        expanded={expanded}
        onZoomIn={() => setZoom((z) => Math.min(1.65, +(z + 0.15).toFixed(2)))}
        onZoomOut={() => setZoom((z) => Math.max(0.45, +(z - 0.15).toFixed(2)))}
        onReset={() => {
          setPan({ x: 0, y: 0 });
          setZoom(0.72);
        }}
        onToggleExpand={() => setExpanded((v) => !v)}
      />

      <svg viewBox="-740 -680 1480 1360" className={s.svg()}>
        <defs>
          <filter id="almanac-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="almanac-soft-halo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="44" />
          </filter>
          <clipPath id="almanac-center-clip"><circle cx="0" cy="0" r="108" /></clipPath>
        </defs>
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          <TreeNodesLayer
            nodes={nodes}
            edges={edges}
            halos={halos}
            nodeMap={nodeMap}
            hoveredId={hoveredId}
            selectedId={selectedId}
            onHover={setHoveredId}
            onSelect={setSelectedId}
            onClearSelection={clearSelection}
          />
        </g>
      </svg>

      <NodeInspector activeNode={activeNode} onClose={clearSelection} />
    </div>
  );
}
