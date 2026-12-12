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
import { treeToolbar as s } from "./TreeToolbar.styles";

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

  return (
    <>
      <div className={s.bar({ side: "left" })}>
        <div className={s.eyebrow()}>{canvas.eyebrow}</div>
        <div className={s.stats()}>
          <span className={s.count()}>
            {completedCount}/{totalLiveFormats}
          </span>
          <span>{canvas.completedSuffix}</span>
        </div>
      </div>

      <div className={s.bar({ side: "right" })}>
        <button type="button" aria-label={canvas.zoomInAria} onClick={onZoomIn} className={s.iconButton()}>
          <PiMagnifyingGlassPlusBold className="h-4 w-4" />
        </button>
        <span className={s.zoomLabel()}>{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label={canvas.zoomOutAria} onClick={onZoomOut} className={s.iconButton()}>
          <PiMagnifyingGlassMinusBold className="h-4 w-4" />
        </button>
        <button type="button" aria-label={canvas.resetAria} onClick={onReset} className={s.iconButton()}>
          <PiCrosshairBold className="h-4 w-4" />
        </button>
        <button type="button" aria-label={canvas.expandAria} onClick={onToggleExpand} className={s.iconButton()}>
          {expanded ? <PiArrowsInSimpleBold className="h-4 w-4" /> : <PiArrowsOutSimpleBold className="h-4 w-4" />}
        </button>
      </div>
    </>
  );
}
