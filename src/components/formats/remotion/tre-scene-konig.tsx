"use client";

import React from "react";
import { filter, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { treeLayout } from "@/components/formats/labs/tre-tree-math";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp, TreeSketch, type SketchEdge, type SketchNode, type SketchTone } from "./tre-scene-kit";
import { TRE_VIEW } from "./tre-scenes-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";
import { STRINGS, PATH, PANEL, SHAPE, Fan } from "./tre-scene-konig-parts";

const KONIG_SCENE = {
  finiteText: { textAnchor: "middle", fill: SKETCH_HEX.dim, fontSize: "12", fontWeight: "bold" },
  binaryText: { x: PANEL.left + PANEL.width / 2, y: 30, textAnchor: "middle", fill: SKETCH_HEX.gold, fontSize: "18", fontWeight: "bold" },
  binaryTree: { r: 16, fontSize: 13 },
  continuation: { stroke: SKETCH_HEX.gold, strokeWidth: "3", strokeDasharray: "4 6" },
  infiniteText: { fill: SKETCH_HEX.gold, fontSize: "20", fontWeight: "bold" },
  konigStamp: { x: 330, y: 78, width: 220, tone: "gold" },
} as const;

/** Babak 3: a finitely branching tree grows; following a child with endless descendants never gets stuck. */
export function KonigScene({ frame, t }: ActProps) {
  const { spots, slots } = treeLayout(SHAPE);
  const span = PANEL.width / slots;
  const deadP = grow(frame, 44, 54);
  const litAt = (s: string) => 54 + PATH.indexOf(s) * 9;
  const isLit = (s: string) => includes(PATH, s) && frame >= litAt(s);
  const toneOf = (s: string) =>
    match({ isLit: isLit(s), isDead: !includes(PATH, s) && deadP > 0.5 })
      .with({ isLit: true }, (): SketchTone => "gold")
      .with({ isDead: true }, (): SketchTone => "dim")
      .otherwise((): SketchTone => "teal");
  const nodes = map(
    STRINGS,
    (s): SketchNode => ({
      id: s,
      x: PANEL.left + (spots[s].slot + 0.5) * span,
      y: PANEL.bottom - spots[s].depth * PANEL.row,
      label: s === "" ? (t.emptyLabel ?? "") : s,
      p: grow(frame, 4 + s.length * 8, 12 + s.length * 8),
      tone: toneOf(s),
      glow: s === PATH[PATH.length - 1] ? grow(frame, 90, 98) : 0,
    }),
  );
  const edges = map(
    SHAPE.links,
    ({ from, to }): SketchEdge => ({
      from,
      to,
      p: grow(frame, 4 + to.length * 8, 12 + to.length * 8),
      tone: toneOf(to),
    }),
  );
  const tip = nodes[STRINGS.indexOf("0101")];
  const sideLabels = map(
    filter(nodes, ({ id }) => id !== "" && !includes(PATH, id)),
    ({ id, x, y }) => {
      const finiteTextKey = `mark-${id}`;
      const finiteTextY = y - 22;
      return (
        <text key={finiteTextKey} x={x} y={finiteTextY} {...KONIG_SCENE.finiteText} opacity={deadP}>
          {t.finiteMark}
        </text>
      );
    },
  );
  const binaryTextOpacity = grow(frame, 4, 14);
  const continuationOpacity = grow(frame, 92, 100);
  const leftStub = { x1: tip.x, y1: tip.y - 18, x2: tip.x - 18, y2: tip.y - 46 };
  const rightStub = { x1: tip.x, y1: tip.y - 18, x2: tip.x + 18, y2: tip.y - 46 };
  const infiniteText = { x: tip.x + 26, y: tip.y - 30, opacity: grow(frame, 92, 100) };
  const konigStampP = grow(frame, 98, 108);
  return (
    <svg viewBox={TRE_VIEW} style={FULL_SIZE}>
      <text {...KONIG_SCENE.binaryText} opacity={binaryTextOpacity}>
        {t.binaryTitle}
      </text>
      <TreeSketch nodes={nodes} edges={edges} {...KONIG_SCENE.binaryTree} />
      <g opacity={continuationOpacity} {...KONIG_SCENE.continuation}>
        <line {...leftStub} />
        <line {...rightStub} />
      </g>
      <text {...infiniteText} {...KONIG_SCENE.infiniteText}>
        {t.infiniteMark}
      </text>
      {sideLabels}
      <Fan frame={frame} t={t} />
      <Stamp {...KONIG_SCENE.konigStamp} text={t.konigStamp} p={konigStampP} />
    </svg>
  );
}
