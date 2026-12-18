"use client";

import React, { useCallback, useState, type RefObject } from "react";
import { PiArrowsOutSimpleBold, PiMinusBold, PiPlusBold, PiXBold } from "react-icons/pi";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ChapterDetail } from "./ChapterDetail";
import { TreeTooltip } from "./TreeTooltip";
import { nodeCentre } from "./geometry";
import type { CurriculumModel } from "./useCurriculumModel";
import type { useTreeCamera } from "./useTreeCamera";
import { treeCanvas as s } from "./TreeCanvas.styles";

const { tree, inspector } = skilltreeCopy;
/** One zoom button press changes the scale by this factor. */
const ZOOM_STEP = 1.35;
/** A chapter in the top share of the window gets its hover card below it. */
const TOP_SHARE = 0.42;

type CameraApi = ReturnType<typeof useTreeCamera>["api"];

/** Hovering names a chapter; its card drops below it when the chapter sits in the top part of the window. */
export function useHoveredChapter(frameRef: RefObject<HTMLDivElement | null>) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isBelow, setBelow] = useState(false);
  const setHovered = useCallback(
    (id: string | null) => {
      setHoveredId(id);
      const { current: frame } = frameRef;
      const frameStyle = frame?.style;
      const scale = Number(frameStyle?.getPropertyValue("--k") || 1);
      const shiftY = parseFloat(frameStyle?.getPropertyValue("--ty") || "0");
      const screenY = id ? nodeCentre(id).y * scale + shiftY : 0;
      setBelow(screenY < (frame?.clientHeight ?? 0) * TOP_SHARE);
    },
    [frameRef]
  );
  return { hoveredId, isBelow, setHovered };
}

interface HoverCardProps {
  readonly hoveredId: string | null;
  readonly selectedId: string | null;
  readonly isBelow: boolean;
  readonly model: CurriculumModel;
}

/** The hover card, for a hovered chapter other than the one already open. */
export function HoverCard({ hoveredId, selectedId, isBelow, model: { status, progress } }: HoverCardProps) {
  if (!hoveredId || hoveredId === selectedId) return null;
  return <TreeTooltip id={hoveredId} status={status[hoveredId]} level={progress.levels[hoveredId]} below={isBelow} />;
}

/** Zoom in, zoom out and show the whole tree. */
export function ZoomToolbar({ api }: { readonly api: CameraApi }) {
  const zoomIn = () => api.zoomBy(ZOOM_STEP);
  const zoomOut = () => api.zoomBy(1 / ZOOM_STEP);
  const resetView = () => api.reset();
  return (
    <div data-map-ui className={s.toolbar()}>
      <button type="button" className={s.tool()} aria-label={tree.zoomInAria} onClick={zoomIn}>
        <PiPlusBold className="h-4 w-4" />
      </button>
      <button type="button" className={s.tool()} aria-label={tree.zoomOutAria} onClick={zoomOut}>
        <PiMinusBold className="h-4 w-4" />
      </button>
      <button type="button" className={s.tool()} aria-label={tree.resetAria} onClick={resetView}>
        <PiArrowsOutSimpleBold className="h-4 w-4" />
      </button>
    </div>
  );
}

interface DetailPanelProps {
  readonly panelRef: RefObject<HTMLElement | null>;
  readonly selectedId: string | null;
  readonly model: CurriculumModel;
  readonly onSelect: (id: string | null) => void;
}

/** The chosen chapter's details beside the tree (a sheet on phones), with a close button. */
export function DetailPanel({ panelRef, selectedId, model, onSelect }: DetailPanelProps) {
  if (!selectedId) return null;
  const close = () => onSelect(null);
  return (
    <aside ref={panelRef} data-map-ui className={s.panel()}>
      <button type="button" className={s.close()} aria-label={inspector.closeAria} onClick={close}>
        <PiXBold className="h-3.5 w-3.5" />
      </button>
      <ChapterDetail id={selectedId} model={model} onSelect={onSelect} />
    </aside>
  );
}
