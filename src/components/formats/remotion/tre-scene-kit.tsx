"use client";

import React from "react";
import { find, map } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit";

export type SketchTone = SceneTone | "dim";

export const SKETCH_HEX: Record<SketchTone, string> = { ...TONE_HEX, dim: "#4f5b66" };

export interface SketchNode {
  id: string;
  x: number;
  y: number;
  label: string;
  /** Appearance progress 0 → 1. */
  p: number;
  tone?: SketchTone;
  /** Extra glow ring (0 → 1). */
  glow?: number;
}

export interface SketchEdge {
  from: string;
  to: string;
  p: number;
  tone?: SketchTone;
}

interface TreeSketchProps {
  nodes: SketchNode[];
  edges: SketchEdge[];
  r?: number;
  fontSize?: number;
}

/** A tree drawn for the animation: edges grow from parent to child, knots fade in, tones recolour them. */
export function TreeSketch({ nodes, edges, r = 20, fontSize = 20 }: TreeSketchProps) {
  const at = (id: string) => find(nodes, { id });
  return (
    <g>
      {map(edges, (e) => {
        const p = at(e.from);
        const q = at(e.to);
        if (!p || !q) return null;
        const tone = e.tone ?? "teal";
        return (
          <line
            key={`${e.from}-${e.to}`}
            x1={p.x}
            y1={p.y - r}
            x2={p.x + (q.x - p.x) * e.p}
            y2={p.y - r + (q.y + r - (p.y - r)) * e.p}
            stroke={SKETCH_HEX[tone]}
            strokeWidth={tone === "gold" || tone === "coral" ? 5 : 3.5}
            strokeLinecap="round"
          />
        );
      })}
      {map(nodes, (n) => {
        const tone = n.tone ?? "teal";
        return (
          <g key={n.id} opacity={n.p}>
            {(n.glow ?? 0) > 0 && <circle cx={n.x} cy={n.y} r={r + 9} fill="none" stroke={SKETCH_HEX.gold} strokeWidth="3" opacity={n.glow} />}
            <circle cx={n.x} cy={n.y} r={r} fill="#13202e" stroke={SKETCH_HEX[tone]} strokeWidth={tone === "teal" ? 3 : 4} />
            <text x={n.x} y={n.y + fontSize * 0.35} textAnchor="middle" fill={tone === "dim" ? SKETCH_HEX.dim : TONE_HEX.base} fontSize={fontSize} fontStyle="italic" fontWeight="bold">
              {n.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

interface StampProps {
  x: number;
  y: number;
  width: number;
  text?: string;
  tone: SceneTone;
  p: number;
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
