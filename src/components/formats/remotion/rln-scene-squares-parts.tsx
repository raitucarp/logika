"use client";

import React from "react";
import { round } from "lodash-es";
import { descent, squares } from "@/components/formats/labs/rln-math";
import { HUE, PlankFloor } from "./rln-scene-kit";

/** The running example: a floor of side 7 with panels of side 5, drawn W px wide. */
export const M = 7;

export const N = 5;

export const F = { x: 60, y: 34, w: 245 };

export const U = F.w / M;

export const MINI = 84;

export const LADDER = descent(M, N);

export const ladderAt = (i: number) => 74 + i * 9;

const MINI_SHAPES = {
  overlapPatch: { fill: HUE.overlap, stroke: "#7A3A0A", strokeWidth: 1.5 },
  firstPanel: { fill: HUE.red, fillOpacity: 0.6 },
  secondPanel: { fill: HUE.yellow, fillOpacity: 0.6 },
} as const;

/** A small Tennenbaum picture: floor m, panels n, the overlap in orange. */
export function Mini({ m, n, x, y }: { readonly m: number; readonly n: number; readonly x: number; readonly y: number }) {
  const u = MINI / m;
  const s = squares(m, n);
  const overlapPatch = {
    x: round(x + MINI - n * u, 2),
    y: round(y + MINI - n * u, 2),
    width: round(s.p * u, 2),
    height: round(s.p * u, 2),
  };
  const overlapSquare = s.p > 0 ? <rect {...overlapPatch} {...MINI_SHAPES.overlapPatch} /> : null;
  const firstPanel = { x, y: round(y + MINI - n * u, 2), width: round(n * u, 2), height: round(n * u, 2) };
  const secondPanel = { x: round(x + MINI - n * u, 2), y, width: round(n * u, 2), height: round(n * u, 2) };
  return (
    <g>
      <PlankFloor x={x} y={y} w={MINI} m={m} />
      <rect {...firstPanel} {...MINI_SHAPES.firstPanel} />
      <rect {...secondPanel} {...MINI_SHAPES.secondPanel} />
      {overlapSquare}
    </g>
  );
}
