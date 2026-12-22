"use client";

import React from "react";
import { constant, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type DoorState, doorX } from "./enumeration-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface GallerySvgProps {
  /** Left edge of the first door, the floor line, and the width of one bilik. */
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly from: number;
  readonly to: number;
  readonly stateOf: (door: number) => DoorState;
  readonly title?: string;
  /** Draw the staircase under door 0. */
  readonly hasStair?: boolean;
  /** Fade both ends, as the row runs on into the mist. */
  readonly hasMist?: boolean;
}

const badgeColor = (state: DoorState) =>
  match(state)
    .with({ kind: "lit" }, constant(HUE.gold))
    .with({ kind: "late" }, constant(HUE.warn))
    .otherwise(constant(HUE.muted));

const GALLERY_SVG = {
  titleText: { fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  leftFade: { fill: "url(#enm-mist-l)" },
  rightFade: { fill: "url(#enm-mist-r)" },
  badgeText: { textAnchor: "middle", fontSize: "13", fontWeight: "bold" },
  doorLeaf: { rx: "3" },
  lamp: { r: 4 },
  doorNumber: { textAnchor: "middle", fill: HUE.ink, fontSize: "13", fontWeight: "bold" },
  rails: { stroke: HUE.ulin, strokeWidth: "3" },
  wallBoard: { fill: HUE.wall, opacity: 0.9 },
  floorBoard: { height: 6, fill: HUE.ulin },
} as const;

interface DoorCellsProps {
  readonly doors: number[];
  readonly x: number;
  readonly cell: number;
  readonly from: number;
  readonly stateOf: (door: number) => DoorState;
  readonly y: number;
  readonly doorHeight: number;
}

/** The doors, each with its lamp, its number and its badge. */
function DoorCells({ doors, x, cell, from, stateOf, y, doorHeight }: DoorCellsProps) {
  const doorWidth = round(cell * 0.62, 2);
  const renderDoorCell = (door: number) => {
    const centerX = doorX(x, cell, from, door);
    const state = stateOf(door);
    const isLit = state.kind === "lit";
    const progress = state.kind === "lit" || state.kind === "late" ? state.progress : 1;
    const doorFill = door === 0 ? "#8F3B2A" : HUE.door;
    const doorStroke = isLit ? HUE.gold : HUE.frame;
    const doorStrokeWidth = isLit ? 3 : 2;
    const lampFill = isLit ? HUE.gold : "#4a3a2a";
    const lampOpacity = isLit ? 0.4 + 0.6 * progress : 1;
    const badgeTextY = y - doorHeight - 16;
    const doorBadge =
      state.kind !== "dark" ? (
        <text x={centerX} y={badgeTextY} {...GALLERY_SVG.badgeText} fill={badgeColor(state)} opacity={progress}>
          {state.badge}
        </text>
      ) : null;
    const doorLeafX = centerX - doorWidth / 2;
    const lampCenterY = y - doorHeight - 6;
    const doorNumberY = y + 22;
    return (
      <g key={door}>
        <rect
          x={doorLeafX}
          y={y - doorHeight}
          width={doorWidth}
          height={doorHeight}
          {...GALLERY_SVG.doorLeaf}
          fill={doorFill}
          stroke={doorStroke}
          strokeWidth={doorStrokeWidth}
        />
        <circle cx={centerX} cy={lampCenterY} {...GALLERY_SVG.lamp} fill={lampFill} opacity={lampOpacity} />
        <text x={centerX} y={doorNumberY} {...GALLERY_SVG.doorNumber}>
          {door}
        </text>
        {doorBadge}
      </g>
    );
  };
  const doorCells = map(doors, renderDoorCell);
  return <>{doorCells}</>;
}

/** A stretch of the longhouse gallery: one bilik door per number, its turn badge above, its number below. */
export function GallerySvg({
  x,
  y,
  cell,
  from,
  to,
  stateOf,
  title,
  hasStair = false,
  hasMist = true,
}: GallerySvgProps) {
  const doors = range(from, to + 1);
  const galleryWidth = doors.length * cell;

  const doorHeight = round(cell * 1.05, 2);
  const titleTextY = y - doorHeight - 34;
  const galleryTitle = title ? (
    <Drawing.Text x={x} y={titleTextY} {...GALLERY_SVG.titleText}>
      {title}
    </Drawing.Text>
  ) : null;
  const leftFade = { x: x - 16, y: y - doorHeight - 30, width: cell * 1.2, height: doorHeight + 60 };
  const leftMist = hasMist ? <Drawing.Rectangle {...leftFade} {...GALLERY_SVG.leftFade} /> : null;
  const rightFade = {
    x: x + galleryWidth + 16 - cell * 1.2,
    y: y - doorHeight - 30,
    width: cell * 1.2,
    height: doorHeight + 60,
  };
  const rightMist = hasMist ? <Drawing.Rectangle {...rightFade} {...GALLERY_SVG.rightFade} /> : null;

  const railsPath = `M${doorX(x, cell, from, 0) - 8} ${y + 6} l-10 34 M${doorX(x, cell, from, 0) + 8} ${y + 6} l10 34 M${doorX(x, cell, from, 0) - 12} ${y + 18} h24 M${doorX(x, cell, from, 0) - 15} ${y + 30} h30`;
  const stairRails = hasStair ? <Drawing.Path d={railsPath} {...GALLERY_SVG.rails} /> : null;
  const wallBoard = { x: x - 10, y: y - doorHeight - 8, width: galleryWidth + 20, height: doorHeight + 8 };
  const floorBoard = { x: x - 14, y, width: galleryWidth + 28 };
  return (
    <Drawing.Group>
      {galleryTitle}
      <Drawing.Rectangle {...wallBoard} {...GALLERY_SVG.wallBoard} />
      <Drawing.Rectangle {...floorBoard} {...GALLERY_SVG.floorBoard} />
      {leftMist}
      {rightMist}
      <DoorCells doors={doors} x={x} cell={cell} from={from} stateOf={stateOf} y={y} doorHeight={doorHeight} />
      {stairRails}
    </Drawing.Group>
  );
}
