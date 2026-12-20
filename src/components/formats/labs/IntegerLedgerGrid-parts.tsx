"use client";

import React from "react";
import { head, last } from "lodash-es";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import { boxInWindow } from "./integer-math";

export interface IntegerLedgerGridProps {
  readonly size: number;
  readonly picks: IntegerSlip[];
  readonly names: string[];
  readonly hovered: IntegerSlip | null;
  readonly axisMasuk: string;
  readonly axisKeluar: string;
  readonly moreMark: string;
  readonly onPick: (slip: IntegerSlip) => void;
  readonly onHover: (slip: IntegerSlip | null) => void;
}

export const CELL = 38;

export const PAD = { left: 56, right: 50, top: 46, bottom: 58 };

/** Colours of picks A, B, C, and the ink on top of each. */
export const PICK_FILL = ["var(--accent-primary)", "var(--accent-secondary)", "var(--accent-gold)"];

export const PICK_INK = ["#ffffff", "#ffffff", "#1f1610"];

export const INK = "var(--ink-secondary)";

export const MUTED = "var(--ink-muted)";

/** How far (in cells) the dashed "goes on" arrow reaches past the window's edge. */
const REACH = 0.95;

const CLASS_LINE = {
  continuation: { strokeWidth: "3", strokeDasharray: "5 5" },
  onwardMark: { fontSize: "16", fontWeight: "bold" },
  startRing: { r: 17, fill: "none", stroke: INK, strokeWidth: "2" },
  classLine: { strokeLinecap: "round" },
} as const;

interface ClassLineProps {
  readonly slip: IntegerSlip;
  readonly size: number;
  readonly pickIndex: number;
  readonly x: (masuk: number) => number;
  readonly y: (keluar: number) => number;
  readonly isFaint?: boolean;
  readonly more: string;
}

/** A class line: from its simplest slip (on an axis) to the window's edge, then dashed past it with an arrow. */
export function ClassLine({ slip, size, pickIndex, x, y, isFaint = false, more }: ClassLineProps) {
  const members = boxInWindow(slip, size);
  const first = head(members);
  const second = last(members);
  if (!first || !second) return null;
  const offset = isFaint ? 0 : (pickIndex - 1) * 2.8;
  const color = isFaint ? MUTED : PICK_FILL[pickIndex];
  const endX = x(second.masuk) + REACH * CELL;
  const endY = y(second.keluar) - REACH * CELL;
  const lineOpacity = isFaint ? 0.55 : 1;
  const lineWidth = isFaint ? 3 : 5;
  const continuationMarkerEnd = `url(#intMore${pickIndex})`;
  const onwardMark = { x: endX + 4, y: endY + 6 };
  const moreStub = !isFaint ? (
    <>
      <line
        x1={x(second.masuk)}
        y1={y(second.keluar)}
        x2={endX}
        y2={endY}
        stroke={color}
        {...CLASS_LINE.continuation}
        markerEnd={continuationMarkerEnd}
      />
      <text {...onwardMark} {...CLASS_LINE.onwardMark} fill={color}>
        {more}
      </text>
      <circle cx={x(first.masuk)} cy={y(first.keluar)} {...CLASS_LINE.startRing} />
    </>
  ) : null;
  const classGroupTransform = `translate(${offset} ${offset})`;
  return (
    <g opacity={lineOpacity} transform={classGroupTransform}>
      <line
        x1={x(first.masuk)}
        y1={y(first.keluar)}
        x2={x(second.masuk)}
        y2={y(second.keluar)}
        stroke={color}
        strokeWidth={lineWidth}
        {...CLASS_LINE.classLine}
      />
      {moreStub}
    </g>
  );
}
