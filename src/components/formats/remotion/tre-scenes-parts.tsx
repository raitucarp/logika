"use client";

import React from "react";
import { includes, map, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tre-scene-kit";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

export const TRE_VIEW = "0 0 880 330";

/** The tree of the section's picture: root r, children a and b, and c, d, e above a. */
const SPOTS = (cx: number) => [
  { x: cx, y: 292 },
  { x: cx - 70, y: 196 },
  { x: cx + 100, y: 196 },
  { x: cx - 160, y: 92 },
  { x: cx - 70, y: 92 },
  { x: cx + 20, y: 92 },
];

export const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [1, 5],
];

export const BRANCHES = [
  [0, 1, 3],
  [0, 1, 4],
  [0, 1, 5],
  [0, 2],
];

/** Frame at which each knot starts to appear: the root, then its children, then a's children. */
const APPEAR = [0, 10, 10, 20, 20, 20];

export const labelsOf = ({ nodes }: StageLabels) => split(nodes ?? "r,a,b,c,d,e", ",");

export function sketch(
  cx: number,
  labels: string[],
  nodeP: (i: number) => number,
  tone: (i: number) => SketchTone,
  glow: (i: number) => number,
) {
  return map(
    SPOTS(cx),
    ({ x, y }, i): SketchNode => ({ id: String(i), x, y, label: labels[i] ?? "", p: nodeP(i), tone: tone(i), glow: glow(i) }),
  );
}

const DEFINITION_SCENE = {
  chainText: { x: 250, y: 36, textAnchor: "middle", fill: SKETCH_HEX.gold, fontSize: "20", fontWeight: "bold" },
  partialStamp: { x: 520, y: 110, width: 320, tone: "teal" },
  rootStamp: { x: 520, y: 170, width: 320, tone: "gold" },
  chainStamp: { x: 520, y: 230, width: 320, tone: "coral" },
} as const;

/** Babak 1: the tree grows from its root; the knots below d line up as a chain; the three demands are stamped. */
export function DefinitionScene({ frame, t }: ActProps) {
  const labels = labelsOf(t);
  const chainP = grow(frame, 36, 48);
  const onChain = (i: number) => includes([0, 1, 4], i);
  const nodes = sketch(
    250,
    labels,
    (i) => grow(frame, APPEAR[i], APPEAR[i] + 8),
    (i) => (chainP > 0.5 && onChain(i) ? "gold" : "teal"),
    (i) =>
      match(i)
        .with(4, () => chainP)
        .with(0, () => grow(frame, 72, 80))
        .otherwise(() => 0),
  );
  const edges = map(
    EDGES,
    ([u, v], k): SketchEdge => ({
      from: String(u),
      to: String(v),
      p: grow(frame, 6 + k * 4, 16 + k * 4),
      tone: chainP > 0.5 && onChain(u) && onChain(v) ? "gold" : "teal",
    }),
  );
  const chainTextOpacity = grow(frame, 44, 56);
  const partialStampP = grow(frame, 60, 70);
  const rootStampP = grow(frame, 72, 82);
  const chainStampP = grow(frame, 84, 94);
  return (
    <svg viewBox={TRE_VIEW} style={FULL_SIZE}>
      <TreeSketch nodes={nodes} edges={edges} />
      <text {...DEFINITION_SCENE.chainText} opacity={chainTextOpacity}>
        {t.chainTag}
      </text>
      <Stamp {...DEFINITION_SCENE.partialStamp} text={t.partialStamp} p={partialStampP} />
      <Stamp {...DEFINITION_SCENE.rootStamp} text={t.rootStamp} p={rootStampP} />
      <Stamp {...DEFINITION_SCENE.chainStamp} text={t.chainStamp} p={chainStampP} />
    </svg>
  );
}
