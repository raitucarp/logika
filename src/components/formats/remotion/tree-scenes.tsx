"use client";

import React from "react";
import { constant, filter, findLastIndex, includes, join, map, some } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchTone } from "./tree-scene-kit";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { TREE_VIEW, EDGES, BRANCHES, labelsOf, sketch } from "./tree-scenes-parts";
import * as Drawing from "@/components/ui/Drawing";

const BRANCH_SCENE = {
  successorText: { x: 260, y: 36, textAnchor: "middle", fill: SKETCH_HEX.coral, fontSize: "20", fontWeight: "bold" },
  countText: { x: 660, y: 150, textAnchor: "middle", fill: SKETCH_HEX.gold, fontSize: "44", fontWeight: "bold" },
  branchText: { x: 660, y: 196, textAnchor: "middle", fill: SKETCH_HEX.base, fontSize: "19", fontStyle: "italic" },
  branchStamp: { x: 500, y: 262, width: 320, tone: "gold" },
} as const;

const toBranchStart = (_: number[], index: number) => 36 + index * 15;

/** Babak 2: a's successors light up, then every branch (maximal chain) is traced and counted. */
export function BranchScene({ frame, labels: otherLabels }: ActionProps) {
  const labels = labelsOf(otherLabels);
  const childrenProgress = grow(frame, 6, 18);
  const starts = map(BRANCHES, toBranchStart);
  const isFrameAboveStartFrame = (startFrame: number) => frame >= startFrame;
  const current = findLastIndex(starts, isFrameAboveStartFrame);
  const branch = current >= 0 ? BRANCHES[current] : [];
  const isIndexBelowCurrent = (_: number[], index: number) => index < current;
  const done = filter(BRANCHES, isIndexBelowCurrent);
  const kid = (index: number) => includes([3, 4, 5], index);
  const chooseBranchTone = (index: number): SketchTone =>
    match({ isLit: includes(branch, index), isKid: current < 0 && childrenProgress > 0.5 && kid(index) })
      .with({ isLit: true }, constant("gold" as const))
      .with({ isKid: true }, constant("coral" as const))
      .otherwise(constant("teal" as const));
  const measureChildGlow = (index: number): number => (index === 1 && current < 0 ? childrenProgress : 0);
  const nodes = sketch(260, labels, constant(1), chooseBranchTone, measureChildGlow);
  const createEdge = ([from, to]: [number, number]): SketchEdge => {
    const isInDoneBranch = (doneBranch: number[]): boolean => includes(doneBranch, to);
    return {
      from: String(from),
      to: String(to),
      progress: 1,
      tone: match({ isLit: includes(branch, from) && includes(branch, to), isSeen: some(done, isInDoneBranch) })
        .with({ isLit: true }, constant("gold" as const))
        .with({ isSeen: true }, constant("base" as const))
        .otherwise(constant("teal" as const)),
    };
  };
  const edges = map(EDGES, createEdge);
  const successorTextOpacity = childrenProgress * (1 - grow(frame, 34, 40));
  const countTextOpacity = grow(frame, 34, 40);
  const branchTextOpacity = grow(frame, 38, 46);
  const branchStampProgress = grow(frame, 96, 106);
  const readKnotLabel = (knotIndex: number) => labels[knotIndex];
  return (
    <Drawing.Canvas viewBox={TREE_VIEW} style={FULL_SIZE}>
      <TreeSketch nodes={nodes} edges={edges} />
      <Drawing.Text {...BRANCH_SCENE.successorText} opacity={successorTextOpacity}>
        {otherLabels.successorTag}
      </Drawing.Text>
      <Drawing.Text {...BRANCH_SCENE.countText} opacity={countTextOpacity}>
        {`${otherLabels.branchCountPrefix ?? ""} ${current + 1}`}
      </Drawing.Text>
      <Drawing.Text {...BRANCH_SCENE.branchText} opacity={branchTextOpacity}>
        {join(map(branch, readKnotLabel), " – ")}
      </Drawing.Text>
      <Stamp {...BRANCH_SCENE.branchStamp} text={otherLabels.branchStamp} progress={branchStampProgress} />
    </Drawing.Canvas>
  );
}
