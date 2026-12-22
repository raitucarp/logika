"use client";

import React from "react";
import { find, map } from "lodash-es";
import { TONE_HEX, type SceneTone } from "./prop-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

export type SketchTone = SceneTone | "dim";

export const SKETCH_HEX: Record<SketchTone, string> = { ...TONE_HEX, dim: "#4f5b66" };

export interface SketchNode {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly label: string;
  /** Appearance progress 0 → 1. */
  readonly progress: number;
  readonly tone?: SketchTone;
  /** Extra glow ring (0 → 1). */
  readonly glow?: number;
}

export interface SketchEdge {
  readonly from: string;
  readonly to: string;
  readonly progress: number;
  readonly tone?: SketchTone;
}

interface TreeSketchProps {
  readonly nodes: SketchNode[];
  readonly edges: SketchEdge[];
  readonly radius?: number;
  readonly fontSize?: number;
}

const TREE_SKETCH = {
  edgeLine: { strokeLinecap: "round" },
  glowRing: { fill: "none", stroke: SKETCH_HEX.gold, strokeWidth: "3" },
  knot: { fill: "#13202e" },
  knotText: { textAnchor: "middle", fontStyle: "italic", fontWeight: "bold" },
} as const;

/** A tree drawn for the animation: edges grow from parent to child, knots fade in, tones recolour them. */
export function TreeSketch({ nodes, edges, radius = 20, fontSize = 20 }: TreeSketchProps) {
  const at = (id: string) => find(nodes, { id });
  const renderSketchEdge = (edge: SketchEdge) => {
    const parent = at(edge.from);
    const child = at(edge.to);
    if (!parent || !child) return null;
    const tone = edge.tone ?? "teal";
    const edgeWidth = tone === "gold" || tone === "coral" ? 5 : 3.5;
    const edgeLineKey = `${edge.from}-${edge.to}`;
    return (
      <Drawing.Line
        key={edgeLineKey}
        x1={parent.x}
        y1={parent.y - radius}
        x2={parent.x + (child.x - parent.x) * edge.progress}
        y2={parent.y - radius + (child.y + radius - (parent.y - radius)) * edge.progress}
        stroke={SKETCH_HEX[tone]}
        strokeWidth={edgeWidth}
        {...TREE_SKETCH.edgeLine}
      />
    );
  };
  const sketchEdges = map(edges, renderSketchEdge);
  const renderSketchNode = (node: SketchNode) => {
    const tone = node.tone ?? "teal";
    const glowRingRadius = radius + 9;
    const nodeGlow =
      (node.glow ?? 0) > 0 ? (
        <Drawing.Circle cx={node.x} cy={node.y} r={glowRingRadius} {...TREE_SKETCH.glowRing} opacity={node.glow} />
      ) : null;
    const nodeStrokeWidth = tone === "teal" ? 3 : 4;
    const nodeTextFill = tone === "dim" ? SKETCH_HEX.dim : TONE_HEX.base;
    const knotTextY = node.y + fontSize * 0.35;
    return (
      <Drawing.Group key={node.id} opacity={node.progress}>
        {nodeGlow}
        <Drawing.Circle
          cx={node.x}
          cy={node.y}
          r={radius}
          {...TREE_SKETCH.knot}
          stroke={SKETCH_HEX[tone]}
          strokeWidth={nodeStrokeWidth}
        />
        <Drawing.Text x={node.x} y={knotTextY} {...TREE_SKETCH.knotText} fill={nodeTextFill} fontSize={fontSize}>
          {node.label}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const sketchNodes = map(nodes, renderSketchNode);
  return (
    <Drawing.Group>
      {sketchEdges}
      {sketchNodes}
    </Drawing.Group>
  );
}

interface StampProps {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly text?: string;
  readonly tone: SceneTone;
  readonly progress: number;
}

const STAMP = {
  stampPlate: { x: 0, y: -20, height: 36, rx: 18, fill: "rgba(15,23,42,0.85)", strokeWidth: "2" },
  stampText: { y: 5, textAnchor: "middle", fontSize: "17", fontWeight: "bold" },
} as const;

/** A rounded verdict stamp that slides in. */
export function Stamp({ x, y, width, text, tone, progress }: StampProps) {
  const stampTransform = `translate(${x + 14 * (1 - progress)}, ${y})`;
  const stampTextX = width / 2;
  return (
    <Drawing.Group opacity={progress} transform={stampTransform}>
      <Drawing.Rectangle {...STAMP.stampPlate} width={width} stroke={TONE_HEX[tone]} />
      <Drawing.Text x={stampTextX} {...STAMP.stampText} fill={TONE_HEX[tone]}>
        {text}
      </Drawing.Text>
    </Drawing.Group>
  );
}
