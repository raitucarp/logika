"use client";

import React from "react";
import { map, range } from "lodash-es";

export const INT_VIEW = "0 0 880 330";

export const HUE = {
  night: "#1A1712",
  ink: "#F6F0E4",
  muted: "rgba(246,240,228,0.55)",
  faint: "rgba(246,240,228,0.14)",
  in: "#5FA8D3",
  out: "#F06449",
  gold: "#EBC163",
  teal: "#49B6C6",
  wood: "#B98A52",
  paper: "#FBF6EA",
};

/** Colours of the class lines on the board, one per balance (cycled). */
export const LINE_HUES = ["#EBC163", "#5FA8D3", "#F06449", "#49B6C6", "#C79BE0", "#8FD18B", "#F2A65A"];

const CRATE_W = 34;

const CRATE_H = 16;

const CRATE_COLUMN = {
  crate: { width: CRATE_W, height: CRATE_H, rx: 3 },
  shine: { width: CRATE_W - 8, height: 3, rx: 1.5, fill: "rgba(255,255,255,0.55)" },
  ground: { stroke: HUE.muted, strokeWidth: "2" },
} as const;

/** A column of `n` fish crates standing on y (bottom), blue for crates in, red for crates out; `s` grows them in. */
export function CrateColumn({
  x,
  y,
  n,
  kind,
  s = 1,
}: {
  readonly x: number;
  readonly y: number;
  readonly n: number;
  readonly kind: "in" | "out";
  readonly s?: number;
}) {
  const shown = Math.round(n * Math.max(0, Math.min(1, s)));
  const fill = kind === "in" ? HUE.in : HUE.out;
  const crates = map(range(shown), (i) => {
    const crate = { x: x - CRATE_W / 2, y: y - (i + 1) * (CRATE_H + 2) };
    const shine = { x: x - CRATE_W / 2 + 4, y: y - (i + 1) * (CRATE_H + 2) + 3 };
    return (
      <g key={i}>
        <rect {...crate} {...CRATE_COLUMN.crate} fill={fill} />
        <rect {...shine} {...CRATE_COLUMN.shine} />
      </g>
    );
  });
  const ground = { x1: x - 24, y1: y + 1, x2: x + 24, y2: y + 1 };
  return (
    <g>
      <line {...ground} {...CRATE_COLUMN.ground} />
      {crates}
    </g>
  );
}
