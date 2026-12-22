"use client";

import React from "react";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export const INVERSE_VIEW = "0 0 880 330";

/** A sign (left) or a spelling (right) of a panel; `slot` is its row. */
export interface WayNode {
  readonly id: string;
  readonly slot: number;
  readonly opacity?: number;
  readonly ring?: SceneTone;
  readonly ringOpacity?: number;
}

/** An arrow of f (left → right, bowing up) or of a way back (right → left, dashed, bowing down). */
export interface WayArrow {
  readonly from: string;
  readonly to: string;
  /** Drawing progress 0 → 1. */
  readonly progress: number;
  readonly tone?: SceneTone;
}

export interface TwoWayPanelProps {
  readonly uniqueIdentifier: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly left: WayNode[];
  readonly right: WayNode[];
  readonly forth: WayArrow[];
  readonly back: WayArrow[];
  readonly title?: string;
  readonly leftLabel?: string;
  readonly rightLabel?: string;
  readonly gap?: number;
}

export const NODE = { width: 58, height: 30 };

/** Arrows of f run from sign to spelling. */
export const IS_FORTH = true;

export const TONES: SceneTone[] = ["base", "gold", "teal", "coral"];

interface WayCurveProps {
  readonly uniqueIdentifier: string;
  readonly startX: number;
  readonly endX: number;
  readonly startY: number;
  readonly endY: number;
  readonly progress: number;
  readonly tone: SceneTone;
  /** The way there bows up, the way back bows down. */
  readonly isForth?: boolean;
}

const WAY_CURVE_CURVE_LINE = { pathLength: 1, fill: "none", strokeDasharray: "1" } as const;

/** One arrow between a sign and a spelling, drawn in by `p`. */
export function WayCurve({
  uniqueIdentifier,
  startX,
  endX,
  startY,
  endY,
  progress,
  tone,
  isForth = false,
}: WayCurveProps) {
  const bow = isForth ? -16 : 16;
  const middleX = (startX + endX) / 2;
  const arrowWidth = isForth ? 2.6 : 3.2;
  const arrowHead = progress > 0.96 ? `url(#${uniqueIdentifier}-${tone})` : undefined;
  const curveLine = {
    d: `M${startX} ${startY + bow / 4} C${middleX} ${startY + bow} ${middleX} ${endY + bow} ${endX} ${endY + bow / 3}`,
    strokeDashoffset: 1 - progress,
  };
  return (
    <Drawing.Path
      {...curveLine}
      {...WAY_CURVE_CURVE_LINE}
      stroke={TONE_HEX[tone]}
      strokeWidth={arrowWidth}
      markerEnd={arrowHead}
    />
  );
}

/** How a sign's leaf pill differs from a spelling's paper slip. */
export const NODE_LOOKS = {
  leaf: { box: { rx: NODE.height / 2, fill: "#3a2c16", stroke: "#d9b56a" }, ringRadius: 21, fontStyle: "italic" },
  paper: { box: { rx: 5, fill: "#13202e", stroke: TONE_HEX.gold }, ringRadius: 9, fontStyle: "normal" },
} as const;

interface WayNodeSvgProps {
  readonly node: WayNode;
  readonly centerX: number;
  readonly centerY: number;
  readonly look: (typeof NODE_LOOKS)[keyof typeof NODE_LOOKS];
}

const WAY_NODE_SVG = {
  ringBox: { width: NODE.width + 12, height: NODE.height + 12, fill: "none", strokeWidth: "3", strokeDasharray: "6 4" },
  box: { width: NODE.width, height: NODE.height, strokeWidth: "2.5" },
  nodeText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "17", fontWeight: "bold" },
} as const;

/** A sign or a spelling in its own shape, ringed when the scene points at it. */
export function WayNodeSvg({ node, centerX, centerY, look }: WayNodeSvgProps) {
  const { id, ring, ringOpacity = 1, opacity = 1 } = node;
  const ringBox = { x: centerX - NODE.width / 2 - 6, y: centerY - NODE.height / 2 - 6, rx: look.ringRadius };
  const nodeRing = ring ? (
    <Drawing.Rectangle {...ringBox} {...WAY_NODE_SVG.ringBox} stroke={TONE_HEX[ring]} opacity={ringOpacity} />
  ) : null;
  const box = { x: centerX - NODE.width / 2, y: centerY - NODE.height / 2 };
  const nodeTextY = centerY + 6;
  return (
    <Drawing.Group opacity={opacity}>
      {nodeRing}
      <Drawing.Rectangle {...box} {...WAY_NODE_SVG.box} {...look.box} />
      <Drawing.Text x={centerX} y={nodeTextY} {...WAY_NODE_SVG.nodeText} fontStyle={look.fontStyle}>
        {id}
      </Drawing.Text>
    </Drawing.Group>
  );
}
