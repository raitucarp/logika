import React from "react";
import { map, range, round } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

export const WOOD = washOf(INK.gold, 16);

const CX = 60;

const CY = 32;

export const SUBS = ["₁", "₂", "₃", "₄"];

/** The four guests sit on the diagonals of the berugaq floor: t₁ front left, then round. */
const ANGLES = map([0.75, 0.25, -0.25, -0.75], (k) => k * Math.PI);

const pt = (r: number, a: number, squash = 0.62) => ({ x: round(CX + r * Math.cos(a), 2), y: round(CY + r * Math.sin(a) * squash, 2) });

const guestAt = (i: number) => pt(25, ANGLES[i]);

export const plateAt = (i: number) => pt(15, ANGLES[i]);

/** Kobokan k_i: right of plate p_i as guest t_i sees it. */
export const bowlAt = (i: number) => {
  const p = plateAt(i);
  const a = ANGLES[i];
  return { x: round(p.x + 6 * Math.sin(a), 2), y: round(p.y - 6 * Math.cos(a) * 0.62, 2) };
};

const LABEL_TEXT = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Label({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.4,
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

const BERUGAQ = {
  post: { stroke: INK.soft, strokeWidth: "1.2" },
  floor: { d: "M14 14 H106 L112 52 H8 Z", fill: WOOD, stroke: INK.soft, strokeWidth: "1.1" },
  legs: { d: "M60 14 V4 M60 52 V42 M12 52 V58 M108 52 V58", stroke: INK.soft, strokeWidth: "1.2" },
  mat: { cx: CX, cy: CY, rx: 32, ry: 19, stroke: INK.gold, strokeWidth: "0.8", strokeDasharray: "2 1.5" },
} as const;

/** Step 1 · the berugaq floor on its legs, six posts, and the round pandan mat. */
export function Berugaq() {
  const posts = map(
    [
      [14, 14],
      [106, 14],
      [8, 52],
      [112, 52],
    ],
    ([x, y]) => {
      const postKey = `${x}-${y}`;
      const postPath = `M${x} ${y} V${y - 10}`;
      return <path key={postKey} d={postPath} {...BERUGAQ.post} />;
    },
  );
  return (
    <>
      <path {...BERUGAQ.floor} />
      {posts}
      <path {...BERUGAQ.legs} />
      <ellipse {...BERUGAQ.mat} />
    </>
  );
}

const GUESTS = {
  head: { r: 2.2, stroke: INK.soft, strokeWidth: "0.9" },
  shoulders: { stroke: INK.soft, strokeWidth: "0.9" },
  dulang: { cx: CX, cy: CY, rx: 8, ry: 5, fill: WOOD, stroke: INK.soft, strokeWidth: "1" },
  tembolaq: { d: `M${CX - 6} ${CY} L${CX} ${CY - 8} L${CX + 6} ${CY}`, stroke: INK.primary, strokeWidth: "1" },
} as const;

/** Step 2 · the dulang under its tembolaq, and the guests t₁ … t₄ round it. */
export function Guests() {
  const guests = map(range(4), (i) => {
    const g = guestAt(i);
    const labelX = g.x + (g.x < CX ? -6 : 6);
    const headCy = g.y - 3;
    const shouldersPath = `M${g.x - 3.5} ${g.y + 2} Q${g.x} ${g.y - 2} ${g.x + 3.5} ${g.y + 2}`;
    const nameTagValue = `t${SUBS[i]}`;
    return (
      <g key={i}>
        <circle cx={g.x} cy={headCy} {...GUESTS.head} />
        <path d={shouldersPath} {...GUESTS.shoulders} />
        <Label x={labelX} y={g.y} v={nameTagValue} />
      </g>
    );
  });
  return (
    <>
      <ellipse {...GUESTS.dulang} />
      <path {...GUESTS.tembolaq} />
      {guests}
    </>
  );
}

const PLATES = {
  cord: { stroke: INK.secondary, strokeWidth: "0.8" },
  plate: { rx: 3, ry: 1.7, fill: INK.surface, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Step 3 · plates p_i before the guests, tied by teal cords: f(t_i) = p_i. */
export function Plates() {
  const plates = map(range(4), (i) => {
    const g = guestAt(i);
    const p = plateAt(i);
    const cordPath = `M${g.x} ${g.y} L${p.x} ${p.y}`;
    return (
      <g key={i}>
        <path d={cordPath} {...PLATES.cord} />
        <ellipse cx={p.x} cy={p.y} {...PLATES.plate} />
      </g>
    );
  });
  return <>{plates}</>;
}
