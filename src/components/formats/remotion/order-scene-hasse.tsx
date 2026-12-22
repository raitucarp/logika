"use client";

import React from "react";
import { map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { ORDER_VIEW } from "./order-scenes";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderDiamondNodeInput {
  x: number;
  y: number;
}

interface DiamondProps {
  readonly frame: number;
  readonly centerX: number;
  readonly labels: string[];
  readonly title?: string;
  readonly note?: string;
  readonly tag?: string;
  readonly delay: number;
}

/** bottom, left, right, top of a four-member Hasse diagram whose two middle members do not compare. */
const spots = (centerX: number) => [
  { x: centerX, y: 270 },
  { x: centerX - 105, y: 165 },
  { x: centerX + 105, y: 165 },
  { x: centerX, y: 60 },
];

const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
];

const DIAMOND = {
  titleText: { y: 22, textAnchor: "middle", fill: TONE_HEX.gold, fontSize: "19", fontWeight: "bold" },
  edgeLine: { stroke: TONE_HEX.teal, strokeWidth: "4", strokeLinecap: "round" },
  noteText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "16", fontStyle: "italic" },
  nodeBox: { width: 84, height: 40, rx: 20, fill: "#13202e", stroke: TONE_HEX.teal, strokeWidth: "3" },
  nodeText: { textAnchor: "middle", fill: TONE_HEX.base, fontSize: "20", fontWeight: "bold" },
  gapLine: { stroke: TONE_HEX.coral, strokeWidth: "3", strokeDasharray: "7 6" },
  tagText: { textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "17", fontWeight: "bold" },
} as const;

function Diamond({ frame, centerX, labels, title, note, tag, delay }: DiamondProps) {
  const corners = spots(centerX);
  const gapProgress = grow(frame, delay + 48, delay + 62);
  const diamondTitle = title ? (
    <text x={centerX} {...DIAMOND.titleText}>
      {title}
    </text>
  ) : null;
  const renderDiamondEdge = ([from, to]: [number, number], index: number) => {
    const edgeLineKey = `${from}-${to}`;
    const edgeLine = {
      x1: corners[from].x,
      y1: corners[from].y - 20,
      x2: corners[from].x + (corners[to].x - corners[from].x) * grow(frame, delay + index * 9, delay + 12 + index * 9),
      y2:
        corners[from].y -
        20 +
        (corners[to].y + 40 - corners[from].y) * grow(frame, delay + index * 9, delay + 12 + index * 9),
    };
    return <line key={edgeLineKey} {...edgeLine} {...DIAMOND.edgeLine} />;
  };
  const diamondEdges = map(EDGES, renderDiamondEdge);
  const noteTextY = corners[1].y + 34;
  const diamondNote = note ? (
    <text x={centerX} y={noteTextY} {...DIAMOND.noteText}>
      {note}
    </text>
  ) : null;
  const renderDiamondNode = ({ x, y }: RenderDiamondNodeInput, index: number) => {
    const nodeGroupOpacity = grow(frame, delay + index * 6 - 6, delay + index * 6 + 4);
    const nodeBox = { x: x - 42, y: y - 20 };
    const nodeTextY = y + 7;
    return (
      <g key={index} opacity={nodeGroupOpacity}>
        <rect {...nodeBox} {...DIAMOND.nodeBox} />
        <text x={x} y={nodeTextY} {...DIAMOND.nodeText}>
          {labels[index]}
        </text>
      </g>
    );
  };
  const diamondNodes = map(corners, renderDiamondNode);
  const gapLine = {
    x1: corners[1].x + 44,
    y1: corners[1].y,
    x2: corners[1].x + 44 + (corners[2].x - corners[1].x - 88) * gapProgress,
    y2: corners[2].y,
  };
  const tagTextY = corners[1].y - 14;
  return (
    <g>
      {diamondTitle}
      {diamondEdges}
      <line {...gapLine} {...DIAMOND.gapLine} />
      <g opacity={gapProgress}>
        <text x={centerX} y={tagTextY} {...DIAMOND.tagText}>
          {tag}
        </text>
        {diamondNote}
      </g>
      {diamondNodes}
    </g>
  );
}

const HASSE_SCENE = {
  subsetDiamond: { centerX: 220, delay: 6 },
  divideDiamond: { centerX: 660, delay: 22 },
} as const;

/** Babak 2: ⊆ on ℘({a, b}) and "divides" on {1, 2, 3, 6}: the two middle members cannot be compared. */
export function HasseScene({ frame, labels }: ActionProps) {
  const subsetDiamondLabels = split(labels.subsetNodes ?? "", ";");
  const divideDiamondLabels = split(labels.divideNodes ?? "", ";");
  return (
    <Drawing.Canvas viewBox={ORDER_VIEW} style={FULL_SIZE}>
      <Diamond
        frame={frame}
        {...HASSE_SCENE.subsetDiamond}
        labels={subsetDiamondLabels}
        title={labels.subsetTitle}
        note={labels.subsetNote}
        tag={labels.incomparableTag}
      />
      <Diamond
        frame={frame}
        {...HASSE_SCENE.divideDiamond}
        labels={divideDiamondLabels}
        title={labels.divideTitle}
        note={labels.divideNote}
        tag={labels.incomparableTag}
      />
    </Drawing.Canvas>
  );
}
