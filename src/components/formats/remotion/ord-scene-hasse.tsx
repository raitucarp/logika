"use client";

import React from "react";
import { map, split } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { ORD_VIEW } from "./ord-scenes";
import { FULL_SIZE, type ActProps } from "./stage-kit";

interface DiamondProps {
  readonly frame: number;
  readonly cx: number;
  readonly labels: string[];
  readonly title?: string;
  readonly note?: string;
  readonly tag?: string;
  readonly delay: number;
}

/** bottom, left, right, top of a four-member Hasse diagram whose two middle members do not compare. */
const spots = (cx: number) => [
  { x: cx, y: 270 },
  { x: cx - 105, y: 165 },
  { x: cx + 105, y: 165 },
  { x: cx, y: 60 },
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

function Diamond({ frame, cx, labels, title, note, tag, delay }: DiamondProps) {
  const p = spots(cx);
  const gapP = grow(frame, delay + 48, delay + 62);
  const diamondTitle = title ? (
    <text x={cx} {...DIAMOND.titleText}>
      {title}
    </text>
  ) : null;
  const diamondEdges = map(EDGES, ([u, v], i) => {
    const edgeLineKey = `${u}-${v}`;
    const edgeLine = {
      x1: p[u].x,
      y1: p[u].y - 20,
      x2: p[u].x + (p[v].x - p[u].x) * grow(frame, delay + i * 9, delay + 12 + i * 9),
      y2: p[u].y - 20 + (p[v].y + 40 - p[u].y) * grow(frame, delay + i * 9, delay + 12 + i * 9),
    };
    return <line key={edgeLineKey} {...edgeLine} {...DIAMOND.edgeLine} />;
  });
  const noteTextY = p[1].y + 34;
  const diamondNote = note ? (
    <text x={cx} y={noteTextY} {...DIAMOND.noteText}>
      {note}
    </text>
  ) : null;
  const diamondNodes = map(p, ({ x, y }, i) => {
    const nodeGroupOpacity = grow(frame, delay + i * 6 - 6, delay + i * 6 + 4);
    const nodeBox = { x: x - 42, y: y - 20 };
    const nodeTextY = y + 7;
    return (
      <g key={i} opacity={nodeGroupOpacity}>
        <rect {...nodeBox} {...DIAMOND.nodeBox} />
        <text x={x} y={nodeTextY} {...DIAMOND.nodeText}>
          {labels[i]}
        </text>
      </g>
    );
  });
  const gapLine = { x1: p[1].x + 44, y1: p[1].y, x2: p[1].x + 44 + (p[2].x - p[1].x - 88) * gapP, y2: p[2].y };
  const tagTextY = p[1].y - 14;
  return (
    <g>
      {diamondTitle}
      {diamondEdges}
      <line {...gapLine} {...DIAMOND.gapLine} />
      <g opacity={gapP}>
        <text x={cx} y={tagTextY} {...DIAMOND.tagText}>
          {tag}
        </text>
        {diamondNote}
      </g>
      {diamondNodes}
    </g>
  );
}

const HASSE_SCENE = {
  subsetDiamond: { cx: 220, delay: 6 },
  divideDiamond: { cx: 660, delay: 22 },
} as const;

/** Babak 2: ⊆ on ℘({a, b}) and "divides" on {1, 2, 3, 6}: the two middle members cannot be compared. */
export function HasseScene({ frame, t }: ActProps) {
  const subsetDiamondLabels = split(t.subsetNodes ?? "", ";");
  const divideDiamondLabels = split(t.divideNodes ?? "", ";");
  return (
    <svg viewBox={ORD_VIEW} style={FULL_SIZE}>
      <Diamond
        frame={frame}
        {...HASSE_SCENE.subsetDiamond}
        labels={subsetDiamondLabels}
        title={t.subsetTitle}
        note={t.subsetNote}
        tag={t.incomparableTag}
      />
      <Diamond
        frame={frame}
        {...HASSE_SCENE.divideDiamond}
        labels={divideDiamondLabels}
        title={t.divideTitle}
        note={t.divideNote}
        tag={t.incomparableTag}
      />
    </svg>
  );
}
