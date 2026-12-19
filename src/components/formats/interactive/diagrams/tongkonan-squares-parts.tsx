import React from "react";
import { map, range } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

/** The floor of side m = 7 boards, U units each, with its top-left corner at (X, Y); panels of side n = 5. */
const M = 7;

const N = 5;

export const U = 8;

export const X = 6;

export const Y = 12;

export const W = M * U;

const P = (2 * N - M) * U;

export const Q = (M - N) * U;

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Label({
  x,
  y,
  v,
  color = INK.soft,
  size = 4,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...LABEL_TEXT} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const FLOOR = {
  gridLine: { stroke: INK.soft, strokeWidth: "0.3", strokeOpacity: "0.5" },
  boards: { x: X, y: Y, width: W, height: W, fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
  sideLabel: { x: X + W / 2, y: Y + W + 7, v: String(M) },
} as const;

/** Step 1 · the floor of 7 × 7 boards. */
export function Floor() {
  const gridLines = map(range(1, M), (i) => {
    const gridLinePath = `M${X + i * U} ${Y} V${Y + W} M${X} ${Y + i * U} H${X + W}`;
    return <path key={i} d={gridLinePath} {...FLOOR.gridLine} />;
  });
  return (
    <>
      <rect {...FLOOR.boards} />
      {gridLines}
      <Label {...FLOOR.sideLabel} />
    </>
  );
}

const PANEL = {
  area: { width: N * U, height: N * U, fillOpacity: "0.3", strokeWidth: "1.2" },
  ring: { r: 5, strokeWidth: "0.8" },
} as const;

/** Steps 2 and 3 · panel A (front-left, drawn lower-left) and panel B (back-right, upper-right). */
export function Panel({ which }: { readonly which: "a" | "b" }) {
  const x = which === "a" ? X : X + W - N * U;
  const y = which === "a" ? Y + W - N * U : Y;
  const panelColor = which === "a" ? INK.primary : INK.gold;
  const ring = { cx: x + (N * U) / 2, cy: y + (N * U) / 2 };
  return (
    <>
      <rect x={x} y={y} {...PANEL.area} fill={panelColor} stroke={panelColor} />
      <circle {...ring} {...PANEL.ring} stroke={panelColor} />
    </>
  );
}

const OVERLAP = {
  area: { x: X + Q, y: Y + Q, width: P, height: P, fill: INK.gold, fillOpacity: "0.55", stroke: INK.soft, strokeWidth: "1.2" },
  sideLabel: { x: X + W / 2, y: Y + W / 2 + 1.5, v: String(P / U) },
} as const;

/** Step 4 · the overlap of side p = 3. */
export function Overlap() {
  return (
    <>
      <rect {...OVERLAP.area} />
      <Label {...OVERLAP.sideLabel} />
    </>
  );
}
