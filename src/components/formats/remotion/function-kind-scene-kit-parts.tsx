"use client";

import React from "react";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export const FUNCTION_KIND_VIEW = "0 0 880 330";

/** A dot of one side of a mapping picture; `slot` is its row (may be fractional while it slides). */
export interface PanelNode {
  readonly id: string;
  readonly label: string;
  readonly slot: number;
  readonly opacity?: number;
  /** Coloured ring around the dot (coral = empty mat, gold = shared mat). */
  readonly ring?: SceneTone;
  readonly ringProgress?: number;
}

export interface PanelArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly progress: number;
  readonly tone?: SceneTone;
}

export interface MappingPanelProps {
  readonly uniqueIdentifier: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly left: PanelNode[];
  readonly right: PanelNode[];
  /** How many rows the right oval spans (shrinks when mats are rolled away). */
  readonly rightSpan: number;
  readonly arrows: PanelArrow[];
  readonly title?: string;
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  /** Distance between rows. */
  readonly gap?: number;
}

export const ARROW_TONES: SceneTone[] = ["base", "gold", "teal", "coral"];

/** The left side holds the dancers, written in italics. */
export const IS_DANCER = true;

export const GAP = 46;

export const DOT_RADIUS = 16;

interface PanelOvalProps {
  readonly centerX: number;
  readonly span: number;
  readonly gap: number;
  readonly rowY: (slot: number) => number;
  readonly stroke: string;
}

const PANEL_OVAL_OVAL_SHAPE = { rx: 36, strokeWidth: "2.5", fill: "none", opacity: 0.7 } as const;

/** The oval around one side of the picture, tall enough for `span` rows. */
export function PanelOval({ centerX, span, gap, rowY, stroke }: PanelOvalProps) {
  const ovalShape = { cx: centerX, cy: rowY((span - 1) / 2), ry: (Math.max(0, span - 1) * gap) / 2 + 28 };
  return <Drawing.Ellipse {...ovalShape} {...PANEL_OVAL_OVAL_SHAPE} stroke={stroke} />;
}

interface GrowingArrowProps {
  readonly uniqueIdentifier: string;
  readonly startX: number;
  readonly endX: number;
  readonly startY: number;
  readonly endY: number;
  readonly progress: number;
  readonly tone: SceneTone;
}

const GROWING_ARROW_ARROW_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** An arrow growing from a dancer to a mat; its head appears once it has arrived. */
export function GrowingArrow({ uniqueIdentifier, startX, endX, startY, endY, progress, tone }: GrowingArrowProps) {
  const arrowWidth = tone === "base" ? 2.6 : 3.6;
  const arrowHead = progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
  const arrowLine = {
    d: `M${startX + DOT_RADIUS + 2} ${startY} C${startX + 70} ${startY} ${endX - 70} ${endY} ${endX - DOT_RADIUS - 6} ${endY}`,
    strokeDashoffset: 1 - progress,
  };
  return (
    <Drawing.Path
      {...arrowLine}
      {...GROWING_ARROW_ARROW_LINE}
      stroke={TONE_HEX[tone]}
      strokeWidth={arrowWidth}
      markerEnd={arrowHead}
    />
  );
}
