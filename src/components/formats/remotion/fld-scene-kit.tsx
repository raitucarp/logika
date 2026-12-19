"use client";

import React from "react";
import { round } from "lodash-es";

export const FLD_VIEW = "0 0 880 330";

/** Colours of the Mandar coast before dawn: sand, sea, the green and red of the inspection flags, gold. */
export const HUE = {
  night: "#12232B",
  ink: "#F4EEDC",
  muted: "rgba(244,238,220,0.6)",
  faint: "rgba(244,238,220,0.14)",
  sand: "#E8D5A8",
  sea: "#6FB7B4",
  gold: "#EBC163",
  ok: "#4FBF73",
  wait: "#E5A823",
  bad: "#F06449",
};

const LINE_LINE_TEXT = { fontWeight: "bold" } as const;

/** A line of text. */
export function Line({
  x,
  y,
  text,
  color = HUE.ink,
  size = 17,
  opacity = 1,
  anchor = "middle",
}: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly color?: string;
  readonly size?: number;
  readonly opacity?: number;
  readonly anchor?: "start" | "middle" | "end";
}) {
  if (opacity <= 0) return null;
  const lineTextOpacity = round(opacity, 2);
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} {...LINE_LINE_TEXT} opacity={lineTextOpacity}>
      {text}
    </text>
  );
}

const MARK = {
  check: { strokeWidth: "3", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" },
  cross: { strokeWidth: "3", strokeLinecap: "round" },
  box: { rx: 5, opacity: "0.22", strokeWidth: "2" },
} as const;

/** A tick (passed) or a cross (failed) in a small rounded square, drawn in by `show`. */
export function Mark({
  x,
  y,
  isMet,
  show,
  size = 22,
}: {
  readonly x: number;
  readonly y: number;
  readonly isMet: boolean;
  readonly show: number;
  readonly size?: number;
}) {
  if (show <= 0) return null;
  const h = size / 2;
  const color = isMet ? HUE.ok : HUE.bad;
  const checkPath = `M${-h * 0.5} 0 L${-h * 0.1} ${h * 0.45} L${h * 0.55} ${-h * 0.45}`;
  const crossPath = `M${-h * 0.45} ${-h * 0.45} L${h * 0.45} ${h * 0.45} M${h * 0.45} ${-h * 0.45} L${-h * 0.45} ${h * 0.45}`;
  const markShape = isMet ? <path d={checkPath} stroke={color} {...MARK.check} /> : <path d={crossPath} stroke={color} {...MARK.cross} />;
  const mark = { opacity: round(show, 2), transform: `translate(${x} ${y}) scale(${round(0.6 + 0.4 * show, 2)})` };
  return (
    <g {...mark}>
      <rect x={-h} y={-h} width={size} height={size} {...MARK.box} fill={color} stroke={color} />
      {markShape}
    </g>
  );
}

const PENNANT_POLE = { stroke: HUE.sand, strokeWidth: "2.5", strokeLinecap: "round" } as const;

/** A small pennant on a pole, its cloth raised by `raise` (0 … 1) and coloured once up. */
export function Pennant({
  x,
  y,
  h,
  raise,
  color,
}: {
  readonly x: number;
  readonly y: number;
  readonly h: number;
  readonly raise: number;
  readonly color: string;
}) {
  const top = y - h;
  const clothY = round(y - 14 - (h - 26) * raise, 2);
  const flagFill = raise > 0.9 ? color : HUE.muted;
  const clothPath = `M${x} ${clothY - 10} L${x + 26} ${clothY - 4} L${x} ${clothY + 4} Z`;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={top} {...PENNANT_POLE} />
      <path d={clothPath} fill={flagFill} />
    </g>
  );
}
