"use client";

import React from "react";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";

export const FNK_VIEW = "0 0 880 330";

/** A dot of one side of a mapping picture; `slot` is its row (may be fractional while it slides). */
export interface PanelNode {
  readonly id: string;
  readonly label: string;
  readonly slot: number;
  readonly opacity?: number;
  /** Coloured ring around the dot (coral = empty mat, gold = shared mat). */
  readonly ring?: SceneTone;
  readonly ringP?: number;
}

export interface PanelArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly p: number;
  readonly tone?: SceneTone;
}

export interface MappingPanelProps {
  readonly uid: string;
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

export const R = 16;

interface PanelOvalProps {
  readonly cx: number;
  readonly span: number;
  readonly gap: number;
  readonly rowY: (slot: number) => number;
  readonly stroke: string;
}

const PANEL_OVAL_OVAL_SHAPE = { rx: 36, strokeWidth: "2.5", fill: "none", opacity: 0.7 } as const;

/** The oval around one side of the picture, tall enough for `span` rows. */
export function PanelOval({ cx, span, gap, rowY, stroke }: PanelOvalProps) {
  const ovalShape = { cx, cy: rowY((span - 1) / 2), ry: (Math.max(0, span - 1) * gap) / 2 + 28 };
  return <ellipse {...ovalShape} {...PANEL_OVAL_OVAL_SHAPE} stroke={stroke} />;
}

interface GrowingArrowProps {
  readonly uid: string;
  readonly startX: number;
  readonly endX: number;
  readonly startY: number;
  readonly endY: number;
  readonly p: number;
  readonly tone: SceneTone;
}

const GROWING_ARROW_ARROW_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** An arrow growing from a dancer to a mat; its head appears once it has arrived. */
export function GrowingArrow({ uid, startX, endX, startY, endY, p, tone }: GrowingArrowProps) {
  const arrowWidth = tone === "base" ? 2.6 : 3.6;
  const arrowHead = p > 0.96 ? `url(#${uid}-${tone})` : undefined;
  const arrowLine = {
    d: `M${startX + R + 2} ${startY} C${startX + 70} ${startY} ${endX - 70} ${endY} ${endX - R - 6} ${endY}`,
    strokeDashoffset: 1 - p,
  };
  return <path {...arrowLine} {...GROWING_ARROW_ARROW_LINE} stroke={TONE_HEX[tone]} strokeWidth={arrowWidth} markerEnd={arrowHead} />;
}
