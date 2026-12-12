"use client";

import React from "react";
import {
  PiMagnifyingGlassPlusBold,
  PiMagnifyingGlassMinusBold,
  PiCrosshairBold,
  PiArrowsOutSimpleBold,
  PiArrowsInSimpleBold,
} from "react-icons/pi";
import skilltreeCopy from "@/data/copy/skilltree.json";

export function TreeToolbar({
  completedCount,
  totalLiveFormats,
  zoom,
  expanded,
  onZoomIn,
  onZoomOut,
  onReset,
  onToggleExpand,
}: {
  completedCount: number;
  totalLiveFormats: number;
  zoom: number;
  expanded: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleExpand: () => void;
}) {
  const { canvas } = skilltreeCopy;
  const barStyle = {
    backgroundColor: "color-mix(in srgb, var(--bg-surface) 90%, transparent)",
    border: "1px solid var(--border-hairline)",
  };

  return (
    <>
      <div className="absolute top-4 left-4 z-20 rounded-2xl px-4 py-2.5 backdrop-blur-md pointer-events-none shadow-sm" style={barStyle}>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
          {canvas.eyebrow}
        </div>
        <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: "var(--ink-secondary)" }}>
          <span className="font-bold" style={{ color: "var(--accent-secondary)" }}>
            {completedCount}/{totalLiveFormats}
          </span>
          <span>{canvas.completedSuffix}</span>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-2xl p-1.5 backdrop-blur-md shadow-sm" style={barStyle}>
        <button type="button" aria-label={canvas.zoomInAria} onClick={onZoomIn} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer">
          <PiMagnifyingGlassPlusBold className="h-4 w-4" />
        </button>
        <span className="text-[11px] font-mono-code px-1.5 min-w-[44px] text-center font-semibold">
          {Math.round(zoom * 100)}%
        </span>
        <button type="button" aria-label={canvas.zoomOutAria} onClick={onZoomOut} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer">
          <PiMagnifyingGlassMinusBold className="h-4 w-4" />
        </button>
        <button type="button" aria-label={canvas.resetAria} onClick={onReset} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer">
          <PiCrosshairBold className="h-4 w-4" />
        </button>
        <button type="button" aria-label={canvas.expandAria} onClick={onToggleExpand} className="h-8 w-8 rounded-xl flex items-center justify-center hover:opacity-80 cursor-pointer">
          {expanded ? <PiArrowsInSimpleBold className="h-4 w-4" /> : <PiArrowsOutSimpleBold className="h-4 w-4" />}
        </button>
      </div>
    </>
  );
}
