"use client";

import React from "react";
import { round } from "lodash-es";

export interface FldSceneProps {
  frame: number;
  t: Record<string, string>;
}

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

/** A line of text. */
export function Line({ x, y, text, color = HUE.ink, size = 17, opacity = 1, anchor = "middle" }: { x: number; y: number; text: string; color?: string; size?: number; opacity?: number; anchor?: "start" | "middle" | "end" }) {
  if (opacity <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight="bold" opacity={round(opacity, 2)}>{text}</text>
  );
}

/** A tick (passed) or a cross (failed) in a small rounded square, drawn in by `show`. */
export function Mark({ x, y, ok, show, size = 22 }: { x: number; y: number; ok: boolean; show: number; size?: number }) {
  if (show <= 0) return null;
  const h = size / 2;
  const color = ok ? HUE.ok : HUE.bad;
  return (
    <g opacity={round(show, 2)} transform={`translate(${x} ${y}) scale(${round(0.6 + 0.4 * show, 2)})`}>
      <rect x={-h} y={-h} width={size} height={size} rx={5} fill={color} opacity="0.22" stroke={color} strokeWidth="2" />
      {ok ? (
        <path d={`M${-h * 0.5} 0 L${-h * 0.1} ${h * 0.45} L${h * 0.55} ${-h * 0.45}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={`M${-h * 0.45} ${-h * 0.45} L${h * 0.45} ${h * 0.45} M${h * 0.45} ${-h * 0.45} L${-h * 0.45} ${h * 0.45}`} stroke={color} strokeWidth="3" strokeLinecap="round" />
      )}
    </g>
  );
}

/** A small pennant on a pole, its cloth raised by `raise` (0 … 1) and coloured once up. */
export function Pennant({ x, y, h, raise, color }: { x: number; y: number; h: number; raise: number; color: string }) {
  const top = y - h;
  const clothY = round(y - 14 - (h - 26) * raise, 2);
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={top} stroke={HUE.sand} strokeWidth="2.5" strokeLinecap="round" />
      <path d={`M${x} ${clothY - 10} L${x + 26} ${clothY - 4} L${x} ${clothY + 4} Z`} fill={raise > 0.9 ? color : HUE.muted} />
    </g>
  );
}
