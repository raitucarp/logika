"use client";

import React from "react";
import { DRAWN_NODE_LOOKS } from "./drawn-node-focus";
import { LAB_LOOKS } from "./lab-looks";

export type ChainColumn = "firstSet" | "secondSet" | "thirdSet";

export const X: Record<ChainColumn, number> = { firstSet: 70, secondSet: 210, thirdSet: 350 };

export const GAP = 48;

const NODE_RADIUS = 16;

export const HUE = {
  firstFunction: "var(--accent-secondary)",
  secondFunction: "var(--accent-primary)",
  gold: "var(--accent-gold)",
  ink: "var(--ink-secondary)",
};

export const CHAIN_CHAIN_STEPS = {
  leg: { fill: "none" },
  halo: { r: NODE_RADIUS + 5, opacity: 0.35 },
  disc: { r: NODE_RADIUS, strokeWidth: 2.4 },
  nodeLabel: { textAnchor: "middle", fontSize: "16", fontWeight: "700", fill: "var(--ink-primary)" },
  setOval: { rx: 34, stroke: HUE.ink, strokeWidth: 1.4, opacity: 0.6 },
  setName: {
    y: 22,
    textAnchor: "middle",
    fontSize: "17",
    fontWeight: "700",
    fontStyle: "italic",
    fill: "var(--ink-primary)",
  },
  drawing: { className: LAB_LOOKS.drawing, fill: "none" },
  firstMapName: {
    x: (X.firstSet + X.secondSet) / 2,
    y: 22,
    textAnchor: "middle",
    fontSize: "16",
    fontWeight: "700",
    fontStyle: "italic",
    fill: HUE.firstFunction,
  },
  secondMapName: {
    x: (X.secondSet + X.thirdSet) / 2,
    y: 22,
    textAnchor: "middle",
    fontSize: "16",
    fontWeight: "700",
    fontStyle: "italic",
    fill: HUE.secondFunction,
  },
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
  const [x1, x2] = [start.x + NODE_RADIUS + 2, end.x - NODE_RADIUS - 6];
  const legPath = `M${x1} ${start.y} C${x1 + 50} ${start.y} ${x2 - 50} ${end.y} ${x2} ${end.y}`;
  const strength = { strokeWidth: isLit ? 3.4 : 2.2, opacity: isFaint ? 0.4 : 1 };
  return <path d={legPath} stroke={hue} {...strength} markerEnd={head} {...CHAIN_CHAIN_STEPS.leg} />;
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
  const pressNode = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onNode?.(column, id);
  };
  const clickNode = () => onNode?.(column, id);
  const button = onNode
    ? { role: "button", tabIndex: 0, className: DRAWN_NODE_LOOKS.pressable, onKeyDown: pressNode }
    : { className: DRAWN_NODE_LOOKS.still };
  const pressedState = onNode ? isPicked : undefined;
  const haloFill = isPicked ? HUE.gold : "transparent";
  const discFill = isLit ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
  const discStroke = isPicked || isLit ? HUE.gold : HUE.ink;
  const nodeLabelY = y + 5.5;
  return (
    <g aria-label={id} aria-pressed={pressedState} {...button} onClick={clickNode}>
      <circle cx={X[column]} cy={y} {...CHAIN_CHAIN_STEPS.halo} fill={haloFill} />
      <circle cx={X[column]} cy={y} {...CHAIN_CHAIN_STEPS.disc} fill={discFill} stroke={discStroke} />
      <text x={X[column]} y={nodeLabelY} {...CHAIN_CHAIN_STEPS.nodeLabel}>
        {id}
      </text>
    </g>
  );
}

interface SetOvalProps {
  readonly column: ChainColumn;
  readonly centerY: number;
  readonly size: number;
}

/** The outline of one set, as tall as its members need. */
export function SetOval({ column, centerY, size }: SetOvalProps) {
  const radiusY = (Math.max(size, 1) * GAP) / 2 + 8;
  return <ellipse cx={X[column]} cy={centerY} ry={radiusY} {...CHAIN_CHAIN_STEPS.setOval} />;
}
