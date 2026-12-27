"use client";

import React, { useCallback, useState, type RefObject } from "react";
import type { IconType } from "react-icons";
import { PiArrowsOutSimpleBold, PiMinusBold, PiPlusBold, PiXBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES, KEEPS_MAP_STILL } from "@/components/ui/attributes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { ChapterDetail } from "./ChapterDetail";
import { TreeTooltip } from "./TreeTooltip";
import { nodeCentre } from "./geometry";
import type { CurriculumModel } from "./useCurriculumModel";
import type { useTreeCamera } from "./useTreeCamera";
import { treeCanvas as treeCanvasStyles } from "./TreeCanvas.styles";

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

/** The hover card, for a hovered chapter other than the one already open, with what the chapter lets the reader do. */
export function HoverCard({ hoveredId, selectedId, isBelow, model: { status, progress, skills } }: HoverCardProps) {
  if (!hoveredId || hoveredId === selectedId) return null;
  const chapter = skills.chapters?.[hoveredId];
  const ability = chapter ? chapter.group.label : null;
  return (
    <TreeTooltip
      id={hoveredId}
      status={status[hoveredId]}
      level={progress.levels[hoveredId]}
      below={isBelow}
      ability={ability}
    />
  );
}

interface ZoomButtonProps {
  readonly label: string;
  readonly Icon: IconType;
  readonly onPress: () => void;
}

const ZoomButton = ({ label, Icon, onPress }: ZoomButtonProps) => (
  <button type={BUTTON_TYPE} className={treeCanvasStyles.tool()} aria-label={label} onClick={onPress}>
    <Icon className={ICON_SIZES.md} />
  </button>
);

interface ZoomToolbarProps {
  readonly api: CameraApi;
}

type ToolbarProps = React.PropsWithChildren;

const ToolbarBox = ({ children }: ToolbarProps) => (
  <div {...KEEPS_MAP_STILL} className={treeCanvasStyles.toolbar()}>
    {children}
  </div>
);

/** Zoom in, zoom out and show the whole tree. */
export function ZoomToolbar({ api }: ZoomToolbarProps) {
  const zoomIn = () => api.zoomBy(ZOOM_STEP);
  const zoomOut = () => api.zoomBy(1 / ZOOM_STEP);
  const resetView = () => api.reset();
  return (
    <ToolbarBox>
      <ZoomButton label={tree.zoomInAria} Icon={PiPlusBold} onPress={zoomIn} />
      <ZoomButton label={tree.zoomOutAria} Icon={PiMinusBold} onPress={zoomOut} />
      <ZoomButton label={tree.resetAria} Icon={PiArrowsOutSimpleBold} onPress={resetView} />
    </ToolbarBox>
  );
}

interface DetailPanelProps {
  readonly panelRef: RefObject<HTMLElement | null>;
  readonly selectedId: string | null;
  readonly model: CurriculumModel;
  readonly onSelect: (id: string | null) => void;
}

interface CloseButtonProps {
  readonly onClose: () => void;
}

const CloseButton = ({ onClose }: CloseButtonProps) => (
  <button type={BUTTON_TYPE} className={treeCanvasStyles.close()} aria-label={inspector.closeAria} onClick={onClose}>
    <PiXBold className={ICON_SIZES.sm} />
  </button>
);

type PanelBoxProps = React.PropsWithChildren<{ readonly panelRef: RefObject<HTMLElement | null> }>;

const PanelBox = ({ panelRef, children }: PanelBoxProps) => (
  <aside ref={panelRef} {...KEEPS_MAP_STILL} className={treeCanvasStyles.panel()}>
    {children}
  </aside>
);

/** The chosen chapter's details beside the tree (a sheet on phones), with a close button; each chapter opens at its top. */
export function DetailPanel({ panelRef, selectedId, model, onSelect }: DetailPanelProps) {
  if (!selectedId) return null;
  const close = () => onSelect(null);
  return (
    <PanelBox key={selectedId} panelRef={panelRef}>
      <CloseButton onClose={close} />
      <ChapterDetail id={selectedId} model={model} onSelect={onSelect} />
    </PanelBox>
  );
}
