"use client";

import React from "react";
import { find, map } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";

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

const TREE_SKETCH = {
  edgeLine: { strokeLinecap: "round" },
  glowRing: { fill: "none", stroke: SKETCH_HEX.gold, strokeWidth: "3" },
  knot: { fill: "#13202e" },
  knotText: { textAnchor: "middle", fontStyle: "italic", fontWeight: "bold" },
} as const;

/** A tree drawn for the animation: edges grow from parent to child, knots fade in, tones recolour them. */
export function TreeSketch({ nodes, edges, r = 20, fontSize = 20 }: TreeSketchProps) {
  const at = (id: string) => find(nodes, { id });
  const sketchEdges = map(edges, (e) => {
    const p = at(e.from);
    const q = at(e.to);
    if (!p || !q) return null;
    const tone = e.tone ?? "teal";
    const edgeWidth = tone === "gold" || tone === "coral" ? 5 : 3.5;
    const edgeLineKey = `${e.from}-${e.to}`;
    return (
      <line
        key={edgeLineKey}
        x1={p.x}
        y1={p.y - r}
        x2={p.x + (q.x - p.x) * e.p}
        y2={p.y - r + (q.y + r - (p.y - r)) * e.p}
        stroke={SKETCH_HEX[tone]}
        strokeWidth={edgeWidth}
        {...TREE_SKETCH.edgeLine}
      />
    );
  });
  const sketchNodes = map(nodes, (n) => {
    const tone = n.tone ?? "teal";
    const glowRingRadius = r + 9;
    const nodeGlow = (n.glow ?? 0) > 0 ? <circle cx={n.x} cy={n.y} r={glowRingRadius} {...TREE_SKETCH.glowRing} opacity={n.glow} /> : null;
    const nodeStrokeWidth = tone === "teal" ? 3 : 4;
    const nodeTextFill = tone === "dim" ? SKETCH_HEX.dim : TONE_HEX.base;
    const knotTextY = n.y + fontSize * 0.35;
    return (
      <g key={n.id} opacity={n.p}>
        {nodeGlow}
        <circle cx={n.x} cy={n.y} r={r} {...TREE_SKETCH.knot} stroke={SKETCH_HEX[tone]} strokeWidth={nodeStrokeWidth} />
        <text x={n.x} y={knotTextY} {...TREE_SKETCH.knotText} fill={nodeTextFill} fontSize={fontSize}>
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

const STAMP = {
  stampPlate: { x: 0, y: -20, height: 36, rx: 18, fill: "rgba(15,23,42,0.85)", strokeWidth: "2" },
  stampText: { y: 5, textAnchor: "middle", fontSize: "17", fontWeight: "bold" },
} as const;

/** A rounded verdict stamp that slides in. */
export function Stamp({ x, y, width, text, tone, p }: StampProps) {
  const stampTransform = `translate(${x + 14 * (1 - p)}, ${y})`;
  const stampTextX = width / 2;
  return (
    <g opacity={p} transform={stampTransform}>
      <rect {...STAMP.stampPlate} width={width} stroke={TONE_HEX[tone]} />
      <text x={stampTextX} {...STAMP.stampText} fill={TONE_HEX[tone]}>
        {text}
      </text>
    </g>
  );
}
