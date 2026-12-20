import React from "react";
import { map } from "lodash-es";
import { INK, washOf } from "./inks";

const ISLET = {
  sand: { stroke: INK.gold, strokeWidth: "1.4", fill: washOf(INK.gold, 18) },
  hill: { stroke: INK.secondary, strokeWidth: "1.6", fill: washOf(INK.secondary, 30) },
} as const;

interface IsletProps {
  readonly x: number;
  readonly y: number;
  readonly radius?: number;
}

/** A small islet: sandy disc with a green hill, centred at (x, y). */
export function Islet({ x, y, radius = 9 }: IsletProps) {
  const sandRadiusY = radius * 0.62;
  const hillPath = `M${x - radius * 0.6} ${y} Q${x} ${y - radius * 1.1} ${x + radius * 0.6} ${y}`;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={radius} ry={sandRadiusY} {...ISLET.sand} />
      <path d={hillPath} {...ISLET.hill} />
    </g>
  );
}

const HEAD_STROKE = { strokeWidth: "1.8", strokeLinejoin: "round" } as const;

interface HeadProps {
  readonly path: string;
  readonly color: string;
}

export const Head = ({ path: otherPath, color }: HeadProps) => <path d={otherPath} stroke={color} {...HEAD_STROKE} />;

const WAVES_LINE = {
  d: "M8 76 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0",
  stroke: washOf(INK.secondary, 45),
  strokeWidth: "1.2",
} as const;

export const Waves = () => <path {...WAVES_LINE} />;

const ISLET_CLUSTER_FRAME = {
  x: "14",
  y: "12",
  width: "92",
  height: "62",
  rx: "8",
  strokeDasharray: "4 3",
  stroke: INK.soft,
  strokeWidth: "1.2",
} as const;

const renderIslet = ([x, y]: number[]) => {
  const isletKey = `${x}-${y}`;
  return <Islet key={isletKey} x={x} y={y} />;
};

export function IsletCluster() {
  const seats = [
    [34, 28],
    [86, 28],
    [86, 58],
    [34, 58],
  ];
  const islets = map(seats, renderIslet);
  return (
    <>
      <rect {...ISLET_CLUSTER_FRAME} />
      {islets}
      <Waves />
    </>
  );
}

const ONE_WAY_LANE = {
  home: { x: 24, y: 50, radius: 11 },
  goal: { x: 96, y: 50, radius: 11 },
  route: { d: "M36 44 Q60 22 84 44", stroke: INK.primary, strokeWidth: "2" },
  routeHead: { path: "M78 40 L84 44 L77 46", color: INK.primary },
  boat: {
    d: "M56 33 h10 l-3 4 h-5 z M60 33 V24 l6 8",
    stroke: INK.soft,
    strokeWidth: "1.3",
    fill: washOf(INK.gold, 25),
  },
} as const;

export function OneWayLane() {
  return (
    <>
      <Islet {...ONE_WAY_LANE.home} />
      <Islet {...ONE_WAY_LANE.goal} />
      <path {...ONE_WAY_LANE.route} />
      <Head {...ONE_WAY_LANE.routeHead} />
      <path {...ONE_WAY_LANE.boat} />
      <Waves />
    </>
  );
}

const ROUND_TRIP = {
  islet: { x: 44, y: 50, radius: 13 },
  loop: { d: "M56 44 C88 18 104 52 70 58", stroke: INK.secondary, strokeWidth: "2" },
  loopHead: { path: "M75 54 L70 58 L76 61", color: INK.secondary },
} as const;

export function RoundTrip() {
  return (
    <>
      <Islet {...ROUND_TRIP.islet} />
      <path {...ROUND_TRIP.loop} />
      <Head {...ROUND_TRIP.loopHead} />
      <Waves />
    </>
  );
}
