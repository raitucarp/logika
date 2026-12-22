"use client";

import React from "react";
import { filter, map, range, times } from "lodash-es";
import { type TreeShape } from "@/components/formats/labs/tree-tree-math";
import { grow } from "./prop-scene-kit-parts";
import { SKETCH_HEX, Stamp } from "./tree-scene-kit";
import { type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

/** A piece of an infinite subtree of the 0/1 strings: the dead strings stop, the golden path never does. */
export const STRINGS = ["", "0", "1", "00", "01", "10", "11", "010", "011", "0100", "0101"];

export const PATH = ["", "0", "01", "010", "0101"];

export const PANEL = { left: 40, width: 520, bottom: 296, row: 62 };

const createNode = (string: string) => ({ id: string, label: string, name: string });
const isNotRootString = (string: string) => string !== "";
const createParentEdge = (string: string) => ({ from: string.slice(0, -1), to: string });

export const SHAPE: TreeShape = {
  nodes: map(STRINGS, createNode),
  links: map(filter(STRINGS, isNotRootString), createParentEdge),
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
export function Fan({ frame, labels }: ActionProps) {
  const root = { x: 740, y: 296 };
  const renderFanBranch = (index: number) => {
    const x = 640 + index * 36;
    const progress = grow(frame, 20 + index * 5, 30 + index * 5);
    const renderBranchDot = (index: number) => {
      const branchDotCenterY = 250 - index * 30;
      return <Drawing.Circle key={index} cx={x} cy={branchDotCenterY} {...FAN.branchDot} />;
    };
    const branchDots = map(range(index + 1), renderBranchDot);
    const branchStemY2 = 250 - index * 30 + 6;
    const branchLine = index > 0 ? <Drawing.Line x1={x} {...FAN.branchStem} x2={x} y2={branchStemY2} /> : null;
    const rootLineY1 = root.y - 8;
    return (
      <Drawing.Group key={index} opacity={progress}>
        <Drawing.Line x1={root.x} y1={rootLineY1} x2={x} {...FAN.rootLine} />
        {branchDots}
        {branchLine}
      </Drawing.Group>
    );
  };
  const fanBranches = times(6, renderFanBranch);
  const fanTextOpacity = grow(frame, 18, 28);
  const moreTextOpacity = grow(frame, 50, 60);
  const rootDotOpacity = grow(frame, 16, 22);
  const fanStampProgress = grow(frame, 80, 90);
  return (
    <Drawing.Group>
      <Drawing.Text {...FAN.fanText} opacity={fanTextOpacity}>
        {labels.fanTitle}
      </Drawing.Text>
      {fanBranches}
      <Drawing.Text {...FAN.moreText} opacity={moreTextOpacity}>
        …
      </Drawing.Text>
      <Drawing.Circle cx={root.x} cy={root.y} {...FAN.rootDot} opacity={rootDotOpacity} />
      <Stamp {...FAN.fanStamp} text={labels.fanStamp} progress={fanStampProgress} />
    </Drawing.Group>
  );
}
