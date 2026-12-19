"use client";

import React from "react";
import { find, map } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit";

export type SketchTone = SceneTone | "dim";

export const SKETCH_HEX: Record<SketchTone, string> = { ...TONE_HEX, dim: "#4f5b66" };

export interface SketchNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly label: string;
  /** Appearance progress 0 → 1. */
  readonly p: number;
  readonly tone?: SketchTone;
  /** Extra glow ring (0 → 1). */
  readonly glow?: number;
}

export interface SketchEdge {
  readonly from: string;
  readonly to: string;
  readonly p: number;
  readonly tone?: SketchTone;
}

interface TreeSketchProps {
  readonly nodes: SketchNode[];
  readonly edges: SketchEdge[];
  readonly r?: number;
  readonly fontSize?: number;
}

/** A tree drawn for the animation: edges grow from parent to child, knots fade in, tones recolour them. */
export function TreeSketch({ nodes, edges, r = 20, fontSize = 20 }: TreeSketchProps) {
  const at = (id: string) => find(nodes, { id });
  const sketchEdges = map(edges, (e) => {
    const p = at(e.from);
    const q = at(e.to);
    if (!p || !q) return null;
    const tone = e.tone ?? "teal";
    const edgeWidth = tone === "gold" || tone === "coral" ? 5 : 3.5;
    return (
      <line
        key={`${e.from}-${e.to}`}
        x1={p.x}
        y1={p.y - r}
        x2={p.x + (q.x - p.x) * e.p}
        y2={p.y - r + (q.y + r - (p.y - r)) * e.p}
        stroke={SKETCH_HEX[tone]}
        strokeWidth={edgeWidth}
        strokeLinecap="round"
      />
    );
  });
  const sketchNodes = map(nodes, (n) => {
    const tone = n.tone ?? "teal";
    const nodeGlow = (n.glow ?? 0) > 0 ? <circle cx={n.x} cy={n.y} r={r + 9} fill="none" stroke={SKETCH_HEX.gold} strokeWidth="3" opacity={n.glow} /> : null;
    const nodeStrokeWidth = tone === "teal" ? 3 : 4;
    const nodeTextFill = tone === "dim" ? SKETCH_HEX.dim : TONE_HEX.base;
    return (
      <g key={n.id} opacity={n.p}>
        {nodeGlow}
        <circle cx={n.x} cy={n.y} r={r} fill="#13202e" stroke={SKETCH_HEX[tone]} strokeWidth={nodeStrokeWidth} />
        <text x={n.x} y={n.y + fontSize * 0.35} textAnchor="middle" fill={nodeTextFill} fontSize={fontSize} fontStyle="italic" fontWeight="bold">
          {n.label}
        </text>
      </g>
    );
  });
  return (
    <g>
      {sketchEdges}
      {sketchNodes}
    </g>
  );
}

interface StampProps {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly text?: string;
  readonly tone: SceneTone;
  readonly p: number;
}

/** A rounded verdict stamp that slides in. */
export function Stamp({ x, y, width, text, tone, p }: StampProps) {
  return (
    <g opacity={p} transform={`translate(${x + 14 * (1 - p)}, ${y})`}>
      <rect x={0} y={-20} width={width} height={36} rx={18} fill="rgba(15,23,42,0.85)" stroke={TONE_HEX[tone]} strokeWidth="2" />
      <text x={width / 2} y={5} textAnchor="middle" fill={TONE_HEX[tone]} fontSize="17" fontWeight="bold">{text}</text>
    </g>
  );
}
