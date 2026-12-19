"use client";

import React from "react";
import { map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { HUE, type DoorState, doorX } from "./enm-scene-kit-parts";

interface GallerySvgProps {
  /** Left edge of the first door, the floor line, and the width of one bilik. */
  readonly x: number;
  readonly y: number;
  readonly cell: number;
  readonly from: number;
  readonly to: number;
  readonly stateOf: (d: number) => DoorState;
  readonly title?: string;
  /** Draw the staircase under door 0. */
  readonly hasStair?: boolean;
  /** Fade both ends, as the row runs on into the mist. */
  readonly hasMist?: boolean;
}

const badgeColor = (s: DoorState) =>
  match(s)
    .with({ kind: "lit" }, () => HUE.gold)
    .with({ kind: "late" }, () => HUE.warn)
    .otherwise(() => HUE.muted);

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
  readonly stateOf: (d: number) => DoorState;
  readonly y: number;
  readonly dh: number;
}

/** The doors, each with its lamp, its number and its badge. */
function DoorCells({ doors, x, cell, from, stateOf, y, dh }: DoorCellsProps) {
  const dw = round(cell * 0.62, 2);
  const doorCells = map(doors, (d) => {
    const cx = doorX(x, cell, from, d);
    const s = stateOf(d);
    const isLit = s.kind === "lit";
    const p = s.kind === "lit" || s.kind === "late" ? s.p : 1;
    const doorFill = d === 0 ? "#8F3B2A" : HUE.door;
    const doorStroke = isLit ? HUE.gold : HUE.frame;
    const doorStrokeWidth = isLit ? 3 : 2;
    const lampFill = isLit ? HUE.gold : "#4a3a2a";
    const lampOpacity = isLit ? 0.4 + 0.6 * p : 1;
    const badgeTextY = y - dh - 16;
    const doorBadge =
      s.kind !== "dark" ? (
        <text x={cx} y={badgeTextY} {...GALLERY_SVG.badgeText} fill={badgeColor(s)} opacity={p}>
          {s.badge}
        </text>
      ) : null;
    const doorLeafX = cx - dw / 2;
    const lampCy = y - dh - 6;
    const doorNumberY = y + 22;
    return (
      <g key={d}>
        <rect
          x={doorLeafX}
          y={y - dh}
          width={dw}
          height={dh}
          {...GALLERY_SVG.doorLeaf}
          fill={doorFill}
          stroke={doorStroke}
          strokeWidth={doorStrokeWidth}
        />
        <circle cx={cx} cy={lampCy} {...GALLERY_SVG.lamp} fill={lampFill} opacity={lampOpacity} />
        <text x={cx} y={doorNumberY} {...GALLERY_SVG.doorNumber}>
          {d}
        </text>
        {doorBadge}
      </g>
    );
  });
  return <>{doorCells}</>;
}

/** A stretch of the longhouse gallery: one bilik door per number, its turn badge above, its number below. */
export function GallerySvg({ x, y, cell, from, to, stateOf, title, hasStair = false, hasMist = true }: GallerySvgProps) {
  const doors = range(from, to + 1);
  const w = doors.length * cell;

  const dh = round(cell * 1.05, 2);
  const titleTextY = y - dh - 34;
  const galleryTitle = title ? (
    <text x={x} y={titleTextY} {...GALLERY_SVG.titleText}>
      {title}
    </text>
  ) : null;
  const leftFade = { x: x - 16, y: y - dh - 30, width: cell * 1.2, height: dh + 60 };
  const leftMist = hasMist ? <rect {...leftFade} {...GALLERY_SVG.leftFade} /> : null;
  const rightFade = { x: x + w + 16 - cell * 1.2, y: y - dh - 30, width: cell * 1.2, height: dh + 60 };
  const rightMist = hasMist ? <rect {...rightFade} {...GALLERY_SVG.rightFade} /> : null;

  const railsPath = `M${doorX(x, cell, from, 0) - 8} ${y + 6} l-10 34 M${doorX(x, cell, from, 0) + 8} ${y + 6} l10 34 M${doorX(x, cell, from, 0) - 12} ${y + 18} h24 M${doorX(x, cell, from, 0) - 15} ${y + 30} h30`;
  const stairRails = hasStair ? <path d={railsPath} {...GALLERY_SVG.rails} /> : null;
  const wallBoard = { x: x - 10, y: y - dh - 8, width: w + 20, height: dh + 8 };
  const floorBoard = { x: x - 14, y, width: w + 28 };
  return (
    <g>
      {galleryTitle}
      <rect {...wallBoard} {...GALLERY_SVG.wallBoard} />
      <rect {...floorBoard} {...GALLERY_SVG.floorBoard} />
      {leftMist}
      {rightMist}
      <DoorCells doors={doors} x={x} cell={cell} from={from} stateOf={stateOf} y={y} dh={dh} />
      {stairRails}
    </g>
  );
}
