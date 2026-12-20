"use client";

import React from "react";
import { head, last } from "lodash-es";
import type { IntSlip } from "@/data/schema/integers-lab";
import { boxInWindow } from "./int-math";

export interface IntLedgerGridProps {
  readonly size: number;
  readonly picks: IntSlip[];
  readonly names: string[];
  readonly hovered: IntSlip | null;
  readonly axisMasuk: string;
  readonly axisKeluar: string;
  readonly moreMark: string;
  readonly onPick: (s: IntSlip) => void;
  readonly onHover: (s: IntSlip | null) => void;
}

export const CELL = 38;

export const PAD = { l: 56, r: 50, t: 46, b: 58 };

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

/** A class line: from its simplest slip (on an axis) to the window's edge, then dashed past it with an arrow. */
export function ClassLine({
  s,
  size,
  i,
  x,
  y,
  isFaint = false,
  more,
}: {
  readonly s: IntSlip;
  readonly size: number;
  readonly i: number;
  readonly x: (m: number) => number;
  readonly y: (k: number) => number;
  readonly isFaint?: boolean;
  readonly more: string;
}) {
  const members = boxInWindow(s, size);
  const a = head(members);
  const b = last(members);
  if (!a || !b) return null;
  const o = isFaint ? 0 : (i - 1) * 2.8;
  const color = isFaint ? MUTED : PICK_FILL[i];
  const ex = x(b.masuk) + REACH * CELL;
  const ey = y(b.keluar) - REACH * CELL;
  const lineOpacity = isFaint ? 0.55 : 1;
  const lineWidth = isFaint ? 3 : 5;
  const continuationMarkerEnd = `url(#intMore${i})`;
  const onwardMark = { x: ex + 4, y: ey + 6 };
  const moreStub = !isFaint ? (
    <>
      <line
        x1={x(b.masuk)}
        y1={y(b.keluar)}
        x2={ex}
        y2={ey}
        stroke={color}
        {...CLASS_LINE.continuation}
        markerEnd={continuationMarkerEnd}
      />
      <text {...onwardMark} {...CLASS_LINE.onwardMark} fill={color}>
        {more}
      </text>
      <circle cx={x(a.masuk)} cy={y(a.keluar)} {...CLASS_LINE.startRing} />
    </>
  ) : null;
  const classGroupTransform = `translate(${o} ${o})`;
  return (
    <g opacity={lineOpacity} transform={classGroupTransform}>
      <line
        x1={x(a.masuk)}
        y1={y(a.keluar)}
        x2={x(b.masuk)}
        y2={y(b.keluar)}
        stroke={color}
        strokeWidth={lineWidth}
        {...CLASS_LINE.classLine}
      />
      {moreStub}
    </g>
  );
}
