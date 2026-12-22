"use client";

import React from "react";
import { round } from "lodash-es";
import { descent, squares } from "@/components/formats/labs/real-line-math";
import { HUE, PlankFloor } from "./real-line-scene-kit";
import * as Drawing from "@/components/ui/Drawing";

/** The running example: a floor of side 7 with panels of side 5, drawn W px wide. */
export const FLOOR_SIDE = 7;

export const PANEL_SIDE = 5;

export const FLOOR_BOX = { x: 60, y: 34, width: 245 };

export const UNIT_PIXELS = FLOOR_BOX.width / FLOOR_SIDE;

export const MINI = 84;

export const LADDER = descent(FLOOR_SIDE, PANEL_SIDE);

export const ladderAt = (index: number) => 74 + index * 9;

const MINI_SHAPES = {
  overlapPatch: { fill: HUE.overlap, stroke: "#7A3A0A", strokeWidth: 1.5 },
  firstPanel: { fill: HUE.red, fillOpacity: 0.6 },
  secondPanel: { fill: HUE.yellow, fillOpacity: 0.6 },
} as const;

interface MiniProps {
  readonly floorSide: number;
  readonly panelSide: number;
  readonly x: number;
  readonly y: number;
}

/** A small Tennenbaum picture: floor m, panels n, the overlap in orange. */
export function Mini({ floorSide, panelSide, x, y }: MiniProps) {
  const unitPixels = MINI / floorSide;
  const otherSquares = squares(floorSide, panelSide);
  const overlapPatch = {
    x: round(x + MINI - panelSide * unitPixels, 2),
    y: round(y + MINI - panelSide * unitPixels, 2),
    width: round(otherSquares.overlapSide * unitPixels, 2),
    height: round(otherSquares.overlapSide * unitPixels, 2),
  };
  const overlapSquare =
    otherSquares.overlapSide > 0 ? <Drawing.Rectangle {...overlapPatch} {...MINI_SHAPES.overlapPatch} /> : null;
  const firstPanel = {
    x,
    y: round(y + MINI - panelSide * unitPixels, 2),
    width: round(panelSide * unitPixels, 2),
    height: round(panelSide * unitPixels, 2),
  };
  const secondPanel = {
    x: round(x + MINI - panelSide * unitPixels, 2),
    y,
    width: round(panelSide * unitPixels, 2),
    height: round(panelSide * unitPixels, 2),
  };
  return (
    <Drawing.Group>
      <PlankFloor x={x} y={y} width={MINI} plankCount={floorSide} />
      <Drawing.Rectangle {...firstPanel} {...MINI_SHAPES.firstPanel} />
      <Drawing.Rectangle {...secondPanel} {...MINI_SHAPES.secondPanel} />
      {overlapSquare}
    </Drawing.Group>
  );
}
