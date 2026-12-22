"use client";

import React from "react";
import { filter, join, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { FieldSvg } from "./zig-field";
import { type PanLook } from "./zig-field-pan";
import { HUE, RakeSvg, TrailSvg, ZIG_VIEW } from "./zig-scene-kit";
import { panText, triangle, walkOf, zigCode } from "@/components/formats/labs/zig-math";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { Pan } from "@/components/formats/labs/zig-math";
import * as Drawing from "@/components/ui/Drawing";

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
export function ZigzagScene({ frame, labels }: ActionProps) {
  const walkProgress = Math.max(0, (frame - START) / STEP);
  const at = WALK[Math.min(WALK.length - 1, Math.floor(walkProgress))];
  const lit = (code: number) => grow(frame, START + code * STEP, START + code * STEP + 4);
  const renderTriangleRow = (index: number) => {
    const isOnCurrentDiagonal = ({ row, column }: Pan) => row + column === index;
    const pans = filter(WALK, isOnCurrentDiagonal);
    const diagonalTextY = Y + 18 + index * 40;
    const panListTextY = Y + 18 + index * 40;
    return (
      <Drawing.Group key={index} opacity={lit(triangle(index))}>
        <Drawing.Text
          {...ZIGZAG_SCENE.diagonalText}
          y={diagonalTextY}
        >{`${labels.diagonalWord ?? "d"} ${index}`}</Drawing.Text>
        <Drawing.Text {...ZIGZAG_SCENE.panListText} y={panListTextY}>
          {join(map(pans, panText), "  ")}
        </Drawing.Text>
      </Drawing.Group>
    );
  };

  const triangleRows = map(range(SIDE), renderTriangleRow);
  const trailLegs = Math.min(WALK.length - 1, walkProgress);
  const rake = { x: X + at.column * CELL + CELL / 2, y: Y + at.row * CELL + CELL / 2 + 8 };
  const triangleTextOpacity = grow(frame, 88, 98);
  const panLook = (row: number, column: number): PanLook =>
    row + column < SIDE ? { salt: lit(zigCode({ row, column })), text: String(zigCode({ row, column })) } : { salt: 0 };
  return (
    <Drawing.Canvas viewBox={ZIG_VIEW} style={FULL_SIZE}>
      <FieldSvg x={X} y={Y} cell={CELL} rows={SIDE} columns={SIDE} title={labels.zigTitle} look={panLook} />
      <TrailSvg x={X} y={Y} cell={CELL} points={WALK} drawnLegs={trailLegs} />
      <RakeSvg {...rake} />
      {triangleRows}
      <Drawing.Text {...ZIGZAG_SCENE.triangleText} opacity={triangleTextOpacity}>
        {labels.triangleLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
