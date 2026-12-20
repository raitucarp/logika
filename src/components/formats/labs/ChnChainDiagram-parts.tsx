"use client";

import React from "react";
import { LAB_LOOKS } from "./lab-looks";

export type ChainColumn = "a" | "b" | "c";

export const X: Record<ChainColumn, number> = { a: 70, b: 210, c: 350 };

export const GAP = 48;

const R = 16;

export const HUE = { f: "var(--accent-secondary)", g: "var(--accent-primary)", gold: "var(--accent-gold)", ink: "var(--ink-secondary)" };

export const CHN_CHAIN_STEPS = {
  leg: { fill: "none" },
  halo: { r: R + 5, opacity: 0.35 },
  disc: { r: R, strokeWidth: 2.4 },
  nodeLabel: { textAnchor: "middle", fontSize: "16", fontWeight: "700", fill: "var(--ink-primary)" },
  setOval: { rx: 34, stroke: HUE.ink, strokeWidth: 1.4, opacity: 0.6 },
  setName: { y: 22, textAnchor: "middle", fontSize: "17", fontWeight: "700", fontStyle: "italic", fill: "var(--ink-primary)" },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  firstMapName: { x: (X.a + X.b) / 2, y: 22, textAnchor: "middle", fontSize: "16", fontWeight: "700", fontStyle: "italic", fill: HUE.f },
  secondMapName: { x: (X.b + X.c) / 2, y: 22, textAnchor: "middle", fontSize: "16", fontWeight: "700", fontStyle: "italic", fill: HUE.g },
} as const;

interface Spot {
  readonly x: number;
  readonly y: number;
}

interface ChainLegProps {
  readonly start: Spot;
  readonly end: Spot;
  readonly isLit: boolean;
  readonly isFaint: boolean;
  readonly hue: string;
  readonly head: string;
}

/** One arrow, from a member to its value in the next set. */
export function ChainLeg({ start, end, isLit, isFaint, hue, head }: ChainLegProps) {
  const [x1, x2] = [start.x + R + 2, end.x - R - 6];
  const legPath = `M${x1} ${start.y} C${x1 + 50} ${start.y} ${x2 - 50} ${end.y} ${x2} ${end.y}`;
  const strength = { strokeWidth: isLit ? 3.4 : 2.2, opacity: isFaint ? 0.4 : 1 };
  return <path d={legPath} stroke={hue} {...strength} markerEnd={head} {...CHN_CHAIN_STEPS.leg} />;
}

interface ChainNodeProps {
  readonly column: ChainColumn;
  readonly id: string;
  readonly y: number;
  readonly isPicked: boolean;
  /** On the walk shown in gold. */
  readonly isLit: boolean;
  readonly onNode?: (column: ChainColumn, id: string) => void;
}

/** One member of a set: a button while the arrows can be redrawn. */
export function ChainNode({ column, id, y, isPicked, isLit, onNode }: ChainNodeProps) {
  const pressNode = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onNode?.(column, id);
  };
  const clickNode = () => onNode?.(column, id);
  const button = onNode
    ? { role: "button", tabIndex: 0, className: "cursor-pointer outline-none", onKeyDown: pressNode }
    : { className: "outline-none" };
  const haloFill = isPicked ? HUE.gold : "transparent";
  const discFill = isLit ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
  const discStroke = isPicked || isLit ? HUE.gold : HUE.ink;
  const nodeLabelY = y + 5.5;
  return (
    <g aria-label={id} {...button} onClick={clickNode}>
      <circle cx={X[column]} cy={y} {...CHN_CHAIN_STEPS.halo} fill={haloFill} />
      <circle cx={X[column]} cy={y} {...CHN_CHAIN_STEPS.disc} fill={discFill} stroke={discStroke} />
      <text x={X[column]} y={nodeLabelY} {...CHN_CHAIN_STEPS.nodeLabel}>
        {id}
      </text>
    </g>
  );
}

/** The outline of one set, as tall as its members need. */
export function SetOval({ column, cy, size }: { readonly column: ChainColumn; readonly cy: number; readonly size: number }) {
  const ry = (Math.max(size, 1) * GAP) / 2 + 8;
  return <ellipse cx={X[column]} cy={cy} ry={ry} {...CHN_CHAIN_STEPS.setOval} />;
}
