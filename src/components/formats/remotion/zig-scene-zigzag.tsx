"use client";

import React from "react";
import { filter, join, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { FieldSvg, type PanLook } from "./zig-field";
import { HUE, RakeSvg, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { panText, triangle, walkOf, zigCode } from "@/components/formats/labs/zig-math";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const X = 80;
const Y = 62;
const CELL = 46;
const SIDE = 5;
const START = 6;
const STEP = 5;
const WALK = walkOf("zigzag", triangle(SIDE));

const ZIGZAG_SCENE = {
  diagonalText: { x: 400, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  panListText: { x: 500, fill: HUE.ink, fontSize: "17" },
  triangleText: { x: 400, y: Y + 18 + SIDE * 40, fill: HUE.teal, fontSize: "15", fontWeight: "bold" },
} as const;

/** Babak 2: Pak Rasyid rakes the short diagonals, 0 … 14 land exactly where the book's array has them, and the list grows diagonal by diagonal. */
export function ZigzagScene({ frame, t }: ActProps) {
  const p = Math.max(0, (frame - START) / STEP);
  const at = WALK[Math.min(WALK.length - 1, Math.floor(p))];
  const lit = (k: number) => grow(frame, START + k * STEP, START + k * STEP + 4);

  const triangleRows = map(range(SIDE), (d) => {
    const pans = filter(WALK, ({ n, m }) => n + m === d);
    const diagonalTextY = Y + 18 + d * 40;
    const panListTextY = Y + 18 + d * 40;
    return (
      <g key={d} opacity={lit(triangle(d))}>
        <text {...ZIGZAG_SCENE.diagonalText} y={diagonalTextY}>{`${t.diagonalWord ?? "d"} ${d}`}</text>
        <text {...ZIGZAG_SCENE.panListText} y={panListTextY}>
          {join(map(pans, panText), "  ")}
        </text>
      </g>
    );
  });
  const trailP = Math.min(WALK.length - 1, p);
  const rake = { x: X + at.m * CELL + CELL / 2, y: Y + at.n * CELL + CELL / 2 + 8 };
  const triangleTextOpacity = grow(frame, 88, 98);
  const panLook = (n: number, m: number): PanLook =>
    n + m < SIDE ? { salt: lit(zigCode({ n, m })), text: String(zigCode({ n, m })) } : { salt: 0 };
  return (
    <svg viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg x={X} y={Y} cell={CELL} rows={SIDE} columns={SIDE} title={t.zigTitle} look={panLook} />
      <TrailSvg x={X} y={Y} cell={CELL} points={WALK} p={trailP} />
      <RakeSvg {...rake} />
      {triangleRows}
      <text {...ZIGZAG_SCENE.triangleText} opacity={triangleTextOpacity}>
        {t.triangleLine}
      </text>
    </svg>
  );
}
