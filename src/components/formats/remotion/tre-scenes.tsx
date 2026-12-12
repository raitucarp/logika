"use client";

import React from "react";
import { filter, findLastIndex, includes, join, map, some, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tre-scene-kit";

export interface TreSceneProps {
  frame: number;
  t: Record<string, string>;
}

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
const EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [1, 5]];
const BRANCHES = [[0, 1, 3], [0, 1, 4], [0, 1, 5], [0, 2]];
/** Frame at which each knot starts to appear: the root, then its children, then a's children. */
const APPEAR = [0, 10, 10, 20, 20, 20];

const labelsOf = (t: Record<string, string>) => split(t.nodes ?? "r,a,b,c,d,e", ",");

function sketch(cx: number, labels: string[], nodeP: (i: number) => number, tone: (i: number) => SketchTone, glow: (i: number) => number) {
  return map(SPOTS(cx), (s, i): SketchNode => ({ id: String(i), x: s.x, y: s.y, label: labels[i] ?? "", p: nodeP(i), tone: tone(i), glow: glow(i) }));
}

/** Babak 1: the tree grows from its root; the knots below d line up as a chain; the three demands are stamped. */
export function DefinitionScene({ frame, t }: TreSceneProps) {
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
        .otherwise(() => 0)
  );
  const edges = map(EDGES, ([u, v], k): SketchEdge => ({
    from: String(u),
    to: String(v),
    p: grow(frame, 6 + k * 4, 16 + k * 4),
    tone: chainP > 0.5 && onChain(u) && onChain(v) ? "gold" : "teal",
  }));
  return (
    <svg viewBox={TRE_VIEW} style={{ width: "100%", height: "100%" }}>
      <TreeSketch nodes={nodes} edges={edges} />
      <text x={250} y={36} textAnchor="middle" fill={SKETCH_HEX.gold} fontSize="20" fontWeight="bold" opacity={grow(frame, 44, 56)}>
        {t.chainTag}
      </text>
      <Stamp x={520} y={110} width={320} text={t.partialStamp} tone="teal" p={grow(frame, 60, 70)} />
      <Stamp x={520} y={170} width={320} text={t.rootStamp} tone="gold" p={grow(frame, 72, 82)} />
      <Stamp x={520} y={230} width={320} text={t.chainStamp} tone="coral" p={grow(frame, 84, 94)} />
    </svg>
  );
}

/** Babak 2: a's successors light up, then every branch (maximal chain) is traced and counted. */
export function BranchScene({ frame, t }: TreSceneProps) {
  const labels = labelsOf(t);
  const kidsP = grow(frame, 6, 18);
  const starts = map(BRANCHES, (_, i) => 36 + i * 15);
  const current = findLastIndex(starts, (s) => frame >= s);
  const branch = current >= 0 ? BRANCHES[current] : [];
  const done = filter(BRANCHES, (_, i) => i < current);
  const kid = (i: number) => includes([3, 4, 5], i);
  const nodes = sketch(
    260,
    labels,
    () => 1,
    (i) =>
      match({ lit: includes(branch, i), kid: current < 0 && kidsP > 0.5 && kid(i) })
        .with({ lit: true }, (): SketchTone => "gold")
        .with({ kid: true }, (): SketchTone => "coral")
        .otherwise((): SketchTone => "teal"),
    (i) => (i === 1 && current < 0 ? kidsP : 0)
  );
  const edges = map(EDGES, ([u, v]): SketchEdge => ({
    from: String(u),
    to: String(v),
    p: 1,
    tone: match({ lit: includes(branch, u) && includes(branch, v), seen: some(done, (b) => includes(b, v)) })
      .with({ lit: true }, (): SketchTone => "gold")
      .with({ seen: true }, (): SketchTone => "base")
      .otherwise((): SketchTone => "teal"),
  }));
  return (
    <svg viewBox={TRE_VIEW} style={{ width: "100%", height: "100%" }}>
      <TreeSketch nodes={nodes} edges={edges} />
      <text x={260} y={36} textAnchor="middle" fill={SKETCH_HEX.coral} fontSize="20" fontWeight="bold" opacity={kidsP * (1 - grow(frame, 34, 40))}>
        {t.successorTag}
      </text>
      <text x={660} y={150} textAnchor="middle" fill={SKETCH_HEX.gold} fontSize="44" fontWeight="bold" opacity={grow(frame, 34, 40)}>
        {`${t.branchCountPrefix ?? ""} ${current + 1}`}
      </text>
      <text x={660} y={196} textAnchor="middle" fill={SKETCH_HEX.base} fontSize="19" fontStyle="italic" opacity={grow(frame, 38, 46)}>
        {join(map(branch, (i) => labels[i]), " – ")}
      </text>
      <Stamp x={500} y={262} width={320} text={t.branchStamp} tone="gold" p={grow(frame, 96, 106)} />
    </svg>
  );
}
