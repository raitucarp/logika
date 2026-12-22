"use client";

import React from "react";
import { constant, includes, map, split } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tree-scene-kit";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface CreateSketchNodeInput {
  x: number;
  y: number;
}

export const TREE_VIEW = "0 0 880 330";

/** The tree of the section's picture: root r, children a and b, and c, d, e above a. */
const SPOTS = (centerX: number) => [
  { x: centerX, y: 292 },
  { x: centerX - 70, y: 196 },
  { x: centerX + 100, y: 196 },
  { x: centerX - 160, y: 92 },
  { x: centerX - 70, y: 92 },
  { x: centerX + 20, y: 92 },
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

type NodeProgressFunction = (index: number) => number;

type ToneFunction = (index: number) => SketchTone;

export function sketch(
  centerX: number,
  labels: string[],
  nodeProgress: NodeProgressFunction,
  tone: ToneFunction,
  glow: NodeProgressFunction
) {
  const createSketchNode = ({ x, y }: CreateSketchNodeInput, index: number): SketchNode => ({
    id: String(index),
    x,
    y,
    label: labels[index] ?? "",
    progress: nodeProgress(index),
    tone: tone(index),
    glow: glow(index),
  });
  return map(SPOTS(centerX), createSketchNode);
}

const DEFINITION_SCENE = {
  chainText: { x: 250, y: 36, textAnchor: "middle", fill: SKETCH_HEX.gold, fontSize: "20", fontWeight: "bold" },
  partialStamp: { x: 520, y: 110, width: 320, tone: "teal" },
  rootStamp: { x: 520, y: 170, width: 320, tone: "gold" },
  chainStamp: { x: 520, y: 230, width: 320, tone: "coral" },
} as const;

/** Babak 1: the tree grows from its root; the knots below d line up as a chain; the three demands are stamped. */
export function DefinitionScene({ frame, labels: otherLabels }: ActionProps) {
  const labels = labelsOf(otherLabels);
  const chainProgress = grow(frame, 36, 48);
  const onChain = (index: number) => includes([0, 1, 4], index);
  const measureKnotGrowth = (index: number) => grow(frame, APPEAR[index], APPEAR[index] + 8);
  const chooseChainTone = (index: number) => (chainProgress > 0.5 && onChain(index) ? "gold" : "teal");
  const measureChainGlow = (index: number) => {
    const whenZero = () => grow(frame, 72, 80);
    return match(index).with(4, constant(chainProgress)).with(0, whenZero).otherwise(constant(0));
  };
  const nodes = sketch(250, labels, measureKnotGrowth, chooseChainTone, measureChainGlow);
  const createEdge = ([from, to]: [number, number], index: number): SketchEdge => ({
    from: String(from),
    to: String(to),
    progress: grow(frame, 6 + index * 4, 16 + index * 4),
    tone: chainProgress > 0.5 && onChain(from) && onChain(to) ? "gold" : "teal",
  });
  const edges = map(EDGES, createEdge);
  const chainTextOpacity = grow(frame, 44, 56);
  const partialStampProgress = grow(frame, 60, 70);
  const rootStampProgress = grow(frame, 72, 82);
  const chainStampProgress = grow(frame, 84, 94);
  return (
    <Drawing.Canvas viewBox={TREE_VIEW} style={FULL_SIZE}>
      <TreeSketch nodes={nodes} edges={edges} />
      <Drawing.Text {...DEFINITION_SCENE.chainText} opacity={chainTextOpacity}>
        {otherLabels.chainTag}
      </Drawing.Text>
      <Stamp {...DEFINITION_SCENE.partialStamp} text={otherLabels.partialStamp} progress={partialStampProgress} />
      <Stamp {...DEFINITION_SCENE.rootStamp} text={otherLabels.rootStamp} progress={rootStampProgress} />
      <Stamp {...DEFINITION_SCENE.chainStamp} text={otherLabels.chainStamp} progress={chainStampProgress} />
    </Drawing.Canvas>
  );
}
