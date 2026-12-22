"use client";

import React from "react";
import { flatMap, head, last, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Line } from "./integer-scene-kit";
import { HUE, INTEGER_VIEW, LINE_HUES } from "./integer-scene-kit-parts";
import { boxInWindow, boxText, pairText, signed, slip } from "../labs/integer-math";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderBoxDotInput {
  incoming: number;
  outgoing: number;
}

/** The board shows slips with masuk and keluar 0 … 6; the boxes light up in this order. */
const SIZE = 7;
const ORDER = [0, 1, -1, 2, -2, 3, -3];
const CELL = 32;
const ORIGIN = { x: 92, y: 290 };
const centerX = (incoming: number) => ORIGIN.x + incoming * CELL;
const centerY = (outgoing: number) => ORIGIN.y - outgoing * CELL;
/** The frame each box's line starts to draw. */
const startOf = (index: number) => 8 + index * 9;
/** The box of balance d, named by its simplest slip. */
const simplestOf = (balance: number) => slip(Math.max(balance, 0), Math.max(-balance, 0));

const BOARD_SCENE = {
  columnNumber: { y: ORIGIN.y + 28, size: 14, color: HUE.muted },
  rowNumber: { x: ORIGIN.x - 24, size: 14, color: HUE.muted },
  band: { strokeWidth: "5", strokeLinecap: "round", opacity: 0.85 },
  origin: { r: 11, fill: "none", strokeWidth: "2.5" },
  boxDot: { r: 5, fill: HUE.ink, opacity: 0.85 },
  swatch: { x: 400, width: 22, height: 6, rx: 3 },
  listText: { x: 432, anchor: "start", size: 16 },
  balanceText: { x: 850, anchor: "end", size: 15, color: HUE.muted },
  boardTitle: { x: ORIGIN.x + ((SIZE - 1) * CELL) / 2, y: 26, size: 17 },
  masukText: { x: centerX(SIZE - 1) + 30, y: ORIGIN.y + 28, anchor: "start", size: 14, color: HUE.in },
  keluarText: { x: ORIGIN.x - 40, y: centerY(SIZE - 1) - 22, anchor: "start", size: 14, color: HUE.out },
  quotientText: { x: 625, y: 300, size: 26, color: HUE.gold },
} as const;

const createDot = (index: number) => {
  const createSlipPoint = (otherIndex: number) => ({ incoming: otherIndex, outgoing: index });
  return map(range(SIZE), createSlipPoint);
};
const renderAxisNumber = (index: number) => {
  const axisMarkKey = `ax${index}`;
  const rowNumberY = centerY(index) + 5;
  return (
    <g key={axisMarkKey}>
      <Line x={centerX(index)} {...BOARD_SCENE.columnNumber} text={String(index)} />
      <Line {...BOARD_SCENE.rowNumber} y={rowNumberY} text={String(index)} />
    </g>
  );
};
const renderBoxDot = ({ incoming, outgoing }: RenderBoxDotInput) => {
  const boxDotKey = `${incoming}-${outgoing}`;
  return <circle key={boxDotKey} cx={centerX(incoming)} cy={centerY(outgoing)} {...BOARD_SCENE.boxDot} />;
};

/**
 * Babak 2: the quarter-plane ℕ² of slips. One box after another lights up as a diagonal line that runs on past
 * the board's edge; the legend names each box by its simplest slip, and at the end ℤ = ℕ²/∼ is the set of boxes.
 */
export function BoardScene({ frame, labels }: ActionProps) {
  const dots = flatMap(range(SIZE), createDot);
  const quotient = grow(frame, 80, 92);
  const axisNumbers = map(range(SIZE), renderAxisNumber);
  const renderDifferenceBand = (balance: number, index: number) => {
    const members = boxInWindow(simplestOf(balance), SIZE);
    const first = head(members);
    const second = last(members);
    const progress = grow(frame, startOf(index), startOf(index) + 10);
    if (!first || !second || progress <= 0) return null;
    const endX = centerX(second.masuk) + 22;
    const endY = centerY(second.keluar) - 22;
    const color = LINE_HUES[index % LINE_HUES.length];
    const band = {
      x1: centerX(first.masuk),
      y1: centerY(first.keluar),
      x2: round(centerX(first.masuk) + (endX - centerX(first.masuk)) * progress, 2),
      y2: round(centerY(first.keluar) + (endY - centerY(first.keluar)) * progress, 2),
    };
    return (
      <Drawing.Group key={balance}>
        <Drawing.Line {...band} stroke={color} {...BOARD_SCENE.band} />
        <Drawing.Circle cx={centerX(first.masuk)} cy={centerY(first.keluar)} {...BOARD_SCENE.origin} stroke={color} />
      </Drawing.Group>
    );
  };
  const differenceBands = map(ORDER, renderDifferenceBand);
  const boxDots = map(dots, renderBoxDot);
  const renderDifferenceLabel = (balance: number, index: number) => {
    const color = LINE_HUES[index % LINE_HUES.length];
    const otherSlip = simplestOf(balance);
    const shown = grow(frame, startOf(index) + 4, startOf(index) + 12);
    const list = `${pairText(otherSlip)}, ${pairText(slip(otherSlip.masuk + 1, otherSlip.keluar + 1))}, …`;
    const legendRowKey = `lg${balance}`;
    const legendRowOpacity = round(shown, 2);
    const swatchY = 52 + index * 30;
    const listText = { y: 60 + index * 30, text: `${boxText(otherSlip)} = {${list}}` };
    const balanceText = { y: 60 + index * 30, text: `${labels.saldoWord ?? ""} ${signed(balance, true)}` } as const;
    return (
      <Drawing.Group key={legendRowKey} opacity={legendRowOpacity}>
        <Drawing.Rectangle {...BOARD_SCENE.swatch} y={swatchY} fill={color} />
        <Line {...BOARD_SCENE.listText} {...listText} />
        <Line {...BOARD_SCENE.balanceText} {...balanceText} />
      </Drawing.Group>
    );
  };
  const differenceLabels = map(ORDER, renderDifferenceLabel);
  const boardTitle = { text: labels.boardTitle ?? "", opacity: grow(frame, 0, 8) } as const;
  const masukTextText = labels.masukAxis ?? "";
  const keluarTextText = labels.keluarAxis ?? "";
  const quotientTextText = labels.quotient ?? "";
  return (
    <Drawing.Canvas viewBox={INTEGER_VIEW} style={FULL_SIZE}>
      <Line {...BOARD_SCENE.boardTitle} {...boardTitle} />
      {axisNumbers}
      <Line {...BOARD_SCENE.masukText} text={masukTextText} />
      <Line {...BOARD_SCENE.keluarText} text={keluarTextText} />
      {differenceBands}
      {boxDots}
      {differenceLabels}
      <Line {...BOARD_SCENE.quotientText} text={quotientTextText} opacity={quotient} />
    </Drawing.Canvas>
  );
}
