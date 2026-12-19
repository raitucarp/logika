import React from "react";
import { filter, join, map, range } from "lodash-es";
import { RUNNING_KAMPUNG, RUNNING_SHORTS, nobodysList } from "@/components/formats/labs/cnt-math";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WALL = washOf(INK.gold, 16);

export const COUNT = RUNNING_SHORTS.length;

export const BAR = nobodysList(RUNNING_KAMPUNG);

/** The list nobody holds, as written on Bang Jali's scroll: {m}. */
export const BAR_TEXT = `{${join(
  filter(RUNNING_SHORTS, (_, i) => BAR[i]),
  ", ",
)}}`;

export const BASE = 60;

export const houseX = (i: number) => 22 + i * 32;

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 4.4,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: number | string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const LANE = {
  wave: { stroke: INK.secondary, strokeWidth: "0.7", opacity: 0.7 },
  brick: { stroke: INK.soft, strokeWidth: "0.4", opacity: 0.6 },
  ground: { d: `M2 ${BASE} H118`, stroke: INK.soft, strokeWidth: "0.9" },
  wall: { x: 4, y: 73, width: 112, height: 6, rx: 1, fill: WALL, stroke: INK.soft, strokeWidth: "0.9" },
} as const;

/** The kampung lane by Setu Babakan: the lake behind, the ground, and the brick lane in front. */
export function Lane() {
  const waves = map(range(3), (i) => {
    const wavePath = `M${6 + i * 40} 14 q4 -2 8 0 t8 0`;
    return <path key={i} d={wavePath} {...LANE.wave} />;
  });
  const reeds = map(range(10), (i) => {
    const brickKey = `b${i}`;
    const brickPath = `M${10 + i * 11} 73 v6`;
    return <path key={brickKey} d={brickPath} {...LANE.brick} />;
  });
  return (
    <>
      {waves}
      <path {...LANE.ground} />
      <rect {...LANE.wall} />
      {reeds}
    </>
  );
}

const HOUSES = {
  walls: { y: BASE - 12, width: 16, height: 12, fill: WALL, stroke: INK.soft, strokeWidth: "0.9" },
  door: { y: BASE - 8, width: 4, height: 8, stroke: INK.soft, strokeWidth: "0.6" },
  roof: { fill: WALL, stroke: INK.primary, strokeWidth: "0.9" },
  fringe: { stroke: INK.soft, strokeWidth: "0.6", strokeDasharray: "1 1" },
  mark: { y: BASE + 8 },
} as const;

/** The Betawi houses (rumah kebaya) of the lane, with a fringed gable roof and their marks b, m, j. */
export function Houses() {
  const houses = map(range(COUNT), (i) => {
    const x = houseX(i);
    const wallsX = x - 8;
    const doorX = x - 2;
    const roofPath = `M${x - 11} ${BASE - 11} L${x} ${BASE - 21} L${x + 11} ${BASE - 11} Z`;
    const fringePath = `M${x - 10} ${BASE - 10} h20`;
    return (
      <g key={i}>
        <rect x={wallsX} {...HOUSES.walls} />
        <rect x={doorX} {...HOUSES.door} />
        <path d={roofPath} {...HOUSES.roof} />
        <path d={fringePath} {...HOUSES.fringe} />
        <Num x={x} {...HOUSES.mark} v={RUNNING_SHORTS[i]} />
      </g>
    );
  });
  return <>{houses}</>;
}

const SCROLLS_SCROLL = { y: BASE - 10.5, width: 6, height: 1.6, rx: 0.8, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.3" } as const;

/** A rolled guest list over every door: g(x), the list of house x. */
export function Scrolls() {
  const scrolls = map(range(COUNT), (i) => {
    const scrollX = houseX(i) - 3;
    return <rect key={i} x={scrollX} {...SCROLLS_SCROLL} />;
  });
  return <>{scrolls}</>;
}
