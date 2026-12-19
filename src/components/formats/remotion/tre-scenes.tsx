"use client";

import React from "react";
import { filter, findLastIndex, includes, join, map, some } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchTone } from "./tre-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { TRE_VIEW, EDGES, BRANCHES, labelsOf, sketch } from "./tre-scenes-parts";

const BRANCH_SCENE = {
  successorText: { x: 260, y: 36, textAnchor: "middle", fill: SKETCH_HEX.coral, fontSize: "20", fontWeight: "bold" },
  countText: { x: 660, y: 150, textAnchor: "middle", fill: SKETCH_HEX.gold, fontSize: "44", fontWeight: "bold" },
  branchText: { x: 660, y: 196, textAnchor: "middle", fill: SKETCH_HEX.base, fontSize: "19", fontStyle: "italic" },
  branchStamp: { x: 500, y: 262, width: 320, tone: "gold" },
} as const;

/** Babak 2: a's successors light up, then every branch (maximal chain) is traced and counted. */
export function BranchScene({ frame, t }: ActProps) {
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
      match({ isLit: includes(branch, i), isKid: current < 0 && kidsP > 0.5 && kid(i) })
        .with({ isLit: true }, (): SketchTone => "gold")
        .with({ isKid: true }, (): SketchTone => "coral")
        .otherwise((): SketchTone => "teal"),
    (i) => (i === 1 && current < 0 ? kidsP : 0),
  );
  const edges = map(
    EDGES,
    ([u, v]): SketchEdge => ({
      from: String(u),
      to: String(v),
      p: 1,
      tone: match({ isLit: includes(branch, u) && includes(branch, v), isSeen: some(done, (b) => includes(b, v)) })
        .with({ isLit: true }, (): SketchTone => "gold")
        .with({ isSeen: true }, (): SketchTone => "base")
        .otherwise((): SketchTone => "teal"),
    }),
  );
  const successorTextOpacity = kidsP * (1 - grow(frame, 34, 40));
  const countTextOpacity = grow(frame, 34, 40);
  const branchTextOpacity = grow(frame, 38, 46);
  const branchStampP = grow(frame, 96, 106);
  return (
    <svg viewBox={TRE_VIEW} style={FULL_SIZE}>
      <TreeSketch nodes={nodes} edges={edges} />
      <text {...BRANCH_SCENE.successorText} opacity={successorTextOpacity}>
        {t.successorTag}
      </text>
      <text {...BRANCH_SCENE.countText} opacity={countTextOpacity}>
        {`${t.branchCountPrefix ?? ""} ${current + 1}`}
      </text>
      <text {...BRANCH_SCENE.branchText} opacity={branchTextOpacity}>
        {join(
          map(branch, (i) => labels[i]),
          " – ",
        )}
      </text>
      <Stamp {...BRANCH_SCENE.branchStamp} text={t.branchStamp} p={branchStampP} />
    </svg>
  );
}
