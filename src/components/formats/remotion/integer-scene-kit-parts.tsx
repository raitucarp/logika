"use client";

import React from "react";
import { map, range } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

export const INTEGER_VIEW = "0 0 880 330";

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

const CRATE_WIDTH = 34;

const CRATE_HEIGHT = 16;

const CRATE_COLUMN = {
  crate: { width: CRATE_WIDTH, height: CRATE_HEIGHT, rx: 3 },
  shine: { width: CRATE_WIDTH - 8, height: 3, rx: 1.5, fill: "rgba(255,255,255,0.55)" },
  ground: { stroke: HUE.muted, strokeWidth: "2" },
} as const;

interface CrateColumnProps {
  readonly x: number;
  readonly y: number;
  readonly crateCount: number;
  readonly kind: "in" | "out";
  readonly growth?: number;
}

/** A column of `n` fish crates standing on y (bottom), blue for crates in, red for crates out; `s` grows them in. */
export function CrateColumn({ x, y, crateCount, kind, growth = 1 }: CrateColumnProps) {
  const shown = Math.round(crateCount * Math.max(0, Math.min(1, growth)));
  const fill = kind === "in" ? HUE.in : HUE.out;
  const renderCrate = (index: number) => {
    const crate = { x: x - CRATE_WIDTH / 2, y: y - (index + 1) * (CRATE_HEIGHT + 2) };
    const shine = { x: x - CRATE_WIDTH / 2 + 4, y: y - (index + 1) * (CRATE_HEIGHT + 2) + 3 };
    return (
      <Drawing.Group key={index}>
        <Drawing.Rectangle {...crate} {...CRATE_COLUMN.crate} fill={fill} />
        <Drawing.Rectangle {...shine} {...CRATE_COLUMN.shine} />
      </Drawing.Group>
    );
  };
  const crates = map(range(shown), renderCrate);
  const ground = { x1: x - 24, y1: y + 1, x2: x + 24, y2: y + 1 };
  return (
    <Drawing.Group>
      <Drawing.Line {...ground} {...CRATE_COLUMN.ground} />
      {crates}
    </Drawing.Group>
  );
}
