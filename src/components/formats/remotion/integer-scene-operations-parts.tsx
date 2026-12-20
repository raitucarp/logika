"use client";

import { HUE } from "./integer-scene-kit-parts";
import { addSlips, multiplySlips, slip } from "../labs/integer-math";

/** The running sums of the scene: [5, 2] + [1, 4] and [2, 5] × [3, 1]. */
export const ADD = { x: slip(5, 2), y: slip(1, 4) };

export const MULTIPLY = { x: slip(2, 5), y: slip(3, 1) };

interface IntegerSlip {
  readonly masuk: number;
  readonly keluar: number;
}

const raw = (integerSlip: IntegerSlip) => `[${integerSlip.masuk}, ${integerSlip.keluar}]`;

const addLine = () => {
  const slip = addSlips(ADD.x, ADD.y);
  return `${raw(ADD.x)} + ${raw(ADD.y)} = [${ADD.x.masuk} + ${ADD.y.masuk}, ${ADD.x.keluar} + ${ADD.y.keluar}] = ${raw(slip)}`;
};

const multiplyLine = () => {
  const { masuk: first, keluar: second } = MULTIPLY.x;
  const { masuk: third, keluar: fourth } = MULTIPLY.y;
  return `${raw(MULTIPLY.x)} × ${raw(MULTIPLY.y)} = [${first}·${third} + ${second}·${fourth}, ${first}·${fourth} + ${second}·${third}] = ${raw(multiplySlips(MULTIPLY.x, MULTIPLY.y))}`;
};

export const OPERATIONS_SCENE = {
  naturalDisc: { cy: 201, r: 17, fill: "rgba(95,168,211,0.25)", stroke: HUE.in, strokeWidth: "2" },
  naturalText: { y: 208, size: 18 },
  embedArrow: { y1: 222, stroke: HUE.gold, strokeWidth: "2.5" },
  seatBox: {
    y: 266,
    width: 80,
    height: 32,
    rx: 7,
    fill: "rgba(235,193,99,0.16)",
    stroke: HUE.gold,
    strokeWidth: "1.5",
  },
  seatText: { y: 288, size: 17, color: HUE.gold },
  addTitle: { x: 40, y: 30, anchor: "start", size: 15, color: HUE.muted },
  addText: { x: 40, y: 58, anchor: "start", text: addLine(), size: 20 },
  addBalance: { x: 840, y: 58, anchor: "end", size: 17, color: HUE.teal },
  multiplyTitle: { x: 40, y: 98, anchor: "start", size: 15, color: HUE.muted },
  multiplyText: { x: 40, y: 126, anchor: "start", text: multiplyLine(), size: 20 },
  multiplyBalance: { x: 840, y: 126, anchor: "end", size: 17, color: HUE.teal },
  embedTitle: { x: 40, y: 170, anchor: "start", size: 15, color: HUE.muted },
  natText: { x: 60, y: 208, size: 20, color: HUE.in },
  integerText: { x: 60, y: 288, size: 20, color: HUE.gold },
  arrowhead: {
    id: "intEmbedArrow",
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "6",
    markerHeight: "6",
    orient: "auto",
  },
  arrowTip: { d: "M0 0 L10 5 L0 10 z", fill: HUE.gold },
  embedText: { x: 840, y: 318, anchor: "end", size: 15, color: HUE.gold },
} as const;
