"use client";

import React from "react";
import { filter, map, range, times } from "lodash-es";
import { type TreeShape } from "@/components/formats/labs/tre-tree-math";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp } from "./tre-scene-kit";
import { type ActProps } from "./stage-kit";

/** A piece of an infinite subtree of the 0/1 strings: the dead strings stop, the golden path never does. */
export const STRINGS = ["", "0", "1", "00", "01", "10", "11", "010", "011", "0100", "0101"];

export const PATH = ["", "0", "01", "010", "0101"];

export const PANEL = { left: 40, width: 520, bottom: 296, row: 62 };

export const SHAPE: TreeShape = {
  nodes: map(STRINGS, (s) => ({ id: s, label: s, name: s })),
  links: map(
    filter(STRINGS, (s) => s !== ""),
    (s) => ({ from: s.slice(0, -1), to: s }),
  ),
};

const FAN = {
  branchDot: { r: 6, fill: "#13202e", stroke: SKETCH_HEX.coral, strokeWidth: "2.5" },
  branchStem: { y1: 244, stroke: SKETCH_HEX.coral, strokeWidth: "2" },
  rootLine: { y2: 250, stroke: SKETCH_HEX.coral, strokeWidth: "2.5" },
  fanText: { x: 740, y: 30, textAnchor: "middle", fill: SKETCH_HEX.coral, fontSize: "18", fontWeight: "bold" },
  moreText: { x: 862, y: 256, fill: SKETCH_HEX.coral, fontSize: "22" },
  rootDot: { r: 9, fill: "#13202e", stroke: SKETCH_HEX.coral, strokeWidth: "3" },
  fanStamp: { x: 630, y: 62, width: 230, tone: "coral" },
} as const;

/** The fan: the root has a child for every n, and the n-th child carries a chain of n knots. */
export function Fan({ frame, t }: ActProps) {
  const root = { x: 740, y: 296 };
  const fanBranches = times(6, (k) => {
    const x = 640 + k * 36;
    const p = grow(frame, 20 + k * 5, 30 + k * 5);
    const branchDots = map(range(k + 1), (j) => {
      const branchDotCy = 250 - j * 30;
      return <circle key={j} cx={x} cy={branchDotCy} {...FAN.branchDot} />;
    });
    const branchStemY2 = 250 - k * 30 + 6;
    const branchLine = k > 0 ? <line x1={x} {...FAN.branchStem} x2={x} y2={branchStemY2} /> : null;
    const rootLineY1 = root.y - 8;
    return (
      <g key={k} opacity={p}>
        <line x1={root.x} y1={rootLineY1} x2={x} {...FAN.rootLine} />
        {branchDots}
        {branchLine}
      </g>
    );
  });
  const fanTextOpacity = grow(frame, 18, 28);
  const moreTextOpacity = grow(frame, 50, 60);
  const rootDotOpacity = grow(frame, 16, 22);
  const fanStampP = grow(frame, 80, 90);
  return (
    <g>
      <text {...FAN.fanText} opacity={fanTextOpacity}>
        {t.fanTitle}
      </text>
      {fanBranches}
      <text {...FAN.moreText} opacity={moreTextOpacity}>
        …
      </text>
      <circle cx={root.x} cy={root.y} {...FAN.rootDot} opacity={rootDotOpacity} />
      <Stamp {...FAN.fanStamp} text={t.fanStamp} p={fanStampP} />
    </g>
  );
}
