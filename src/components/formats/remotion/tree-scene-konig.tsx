"use client";

import React from "react";
import { constant, filter, includes, map, indexOf } from "lodash-es";
import { match } from "ts-pattern";
import { treeLayout } from "@/components/formats/labs/tree-tree-math";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tree-scene-kit";
import { TREE_VIEW } from "./tree-scenes-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import { STRINGS, PATH, PANEL, SHAPE, Fan } from "./tree-scene-konig-parts";
import type { TreesLink } from "@/data/schema/trees-lab";
import * as Drawing from "@/components/ui/Drawing";

const KONIG_SCENE = {
  finiteText: { textAnchor: "middle", fill: SKETCH_HEX.dim, fontSize: "12", fontWeight: "bold" },
  binaryText: {
    x: PANEL.left + PANEL.width / 2,
    y: 30,
    textAnchor: "middle",
    fill: SKETCH_HEX.gold,
    fontSize: "18",
    fontWeight: "bold",
  },
  binaryTree: { radius: 16, fontSize: 13 },
  continuation: { stroke: SKETCH_HEX.gold, strokeWidth: "3", strokeDasharray: "4 6" },
  infiniteText: { fill: SKETCH_HEX.gold, fontSize: "20", fontWeight: "bold" },
  konigStamp: { x: 330, y: 78, width: 220, tone: "gold" },
} as const;

/** Babak 3: a finitely branching tree grows; following a child with endless descendants never gets stuck. */
export function KonigScene({ frame, labels }: ActionProps) {
  const { spots, slots } = treeLayout(SHAPE);
  const span = PANEL.width / slots;
  const deadProgress = grow(frame, 44, 54);
  const litAt = (string: string) => 54 + indexOf(PATH, string) * 9;
  const isLit = (string: string) => includes(PATH, string) && frame >= litAt(string);
  const toneOf = (string: string) =>
    match({ isLit: isLit(string), isDead: !includes(PATH, string) && deadProgress > 0.5 })
      .returnType<SketchTone>()
      .with({ isLit: true }, constant("gold"))
      .with({ isDead: true }, constant("dim"))
      .otherwise(constant("teal"));
  const createNode = (string: string): SketchNode => ({
    id: string,
    x: PANEL.left + (spots[string].slot + 0.5) * span,
    y: PANEL.bottom - spots[string].depth * PANEL.row,
    label: string === "" ? (labels.emptyLabel ?? "") : string,
    progress: grow(frame, 4 + string.length * 8, 12 + string.length * 8),
    tone: toneOf(string),
    glow: string === PATH[PATH.length - 1] ? grow(frame, 90, 98) : 0,
  });
  const nodes = map(STRINGS, createNode);
  const createEdge = ({ from, to }: TreesLink): SketchEdge => ({
    from,
    to,
    progress: grow(frame, 4 + to.length * 8, 12 + to.length * 8),
    tone: toneOf(to),
  });
  const edges = map(SHAPE.links, createEdge);
  const tip = nodes[indexOf(STRINGS, "0101")];
  const isOffPathNode = ({ id }: SketchNode) => id !== "" && !includes(PATH, id);
  const renderSideLabel = ({ id, x, y }: SketchNode) => {
    const finiteTextKey = `mark-${id}`;
    const finiteTextY = y - 22;
    return (
      <Drawing.Text key={finiteTextKey} x={x} y={finiteTextY} {...KONIG_SCENE.finiteText} opacity={deadProgress}>
        {labels.finiteMark}
      </Drawing.Text>
    );
  };
  const sideLabels = map(filter(nodes, isOffPathNode), renderSideLabel);
  const binaryTextOpacity = grow(frame, 4, 14);
  const continuationOpacity = grow(frame, 92, 100);
  const leftStub = { x1: tip.x, y1: tip.y - 18, x2: tip.x - 18, y2: tip.y - 46 };
  const rightStub = { x1: tip.x, y1: tip.y - 18, x2: tip.x + 18, y2: tip.y - 46 };
  const infiniteText = { x: tip.x + 26, y: tip.y - 30, opacity: grow(frame, 92, 100) };
  const konigStampProgress = grow(frame, 98, 108);
  return (
    <Drawing.Canvas viewBox={TREE_VIEW} style={FULL_SIZE}>
      <Drawing.Text {...KONIG_SCENE.binaryText} opacity={binaryTextOpacity}>
        {labels.binaryTitle}
      </Drawing.Text>
      <TreeSketch nodes={nodes} edges={edges} {...KONIG_SCENE.binaryTree} />
      <Drawing.Group opacity={continuationOpacity} {...KONIG_SCENE.continuation}>
        <Drawing.Line {...leftStub} />
        <Drawing.Line {...rightStub} />
      </Drawing.Group>
      <Drawing.Text {...infiniteText} {...KONIG_SCENE.infiniteText}>
        {labels.infiniteMark}
      </Drawing.Text>
      {sideLabels}
      <Fan frame={frame} labels={labels} />
      <Stamp {...KONIG_SCENE.konigStamp} text={labels.konigStamp} progress={konigStampProgress} />
    </Drawing.Canvas>
  );
}
