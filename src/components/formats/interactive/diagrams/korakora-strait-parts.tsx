import React from "react";
import { filter, map, round } from "lodash-es";
import { TERNATE_BERTHS, TIDORE_BERTHS, hamid, writeNum } from "@/components/assembly3d/sculpt-korakora-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

const SAND = washOf(INK.gold, 18);

export const SEA = washOf(INK.secondary, 10);

/** Shore edges, pier tips, and the y of the i-th berth (0-based, top to bottom). */
export const LEFT = 24;

export const RIGHT = 96;

export const PIER = 7;

const by = (i: number) => 16 + i * 10.4;

export const ternateY = (n: number) => by(n - 1);

export const tidoreY = (z: number) => by(z + 2);

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 4,
}: {
  readonly x: number;
  readonly y: number;
  readonly v: string;
  readonly color?: string;
  readonly size?: number;
}) {
  return (
    <text x={x} y={y} {...NUM_LABEL} fontSize={size} fill={color}>
      {v}
    </text>
  );
}

const SHORE = {
  pier: { stroke: INK.soft, strokeWidth: "1.6" },
  land: { y: 4, height: 76, rx: 2, fill: SAND, stroke: INK.soft, strokeWidth: "0.6" },
  volcano: { fill: SAND, stroke: INK.soft, strokeWidth: "0.7" },
} as const;

/** A shore with its volcano and numbered piers: Ternate (berths 1 … 6) on the left, Tidore (−2 … 3) on the right. */
export function Shore({ side }: { readonly side: "ternate" | "tidore" }) {
  const isLeft = side === "ternate";
  const edge = isLeft ? LEFT : RIGHT;
  const out = isLeft ? 2 : 118;
  const peak = isLeft ? 11 : 109;
  const berths = isLeft ? map(TERNATE_BERTHS, (n) => ({ v: n, y: ternateY(n) })) : map(TIDORE_BERTHS, (z) => ({ v: z, y: tidoreY(z) }));
  const piers = map(berths, ({ v, y }) => {
    const pierPath = `M${edge} ${y} H${isLeft ? edge + PIER : edge - PIER}`;
    const labelX = isLeft ? edge - 6 : edge + 6;
    const pierNumberY = y + 1.4;
    return (
      <g key={v}>
        <path d={pierPath} {...SHORE.pier} />
        <Num x={labelX} y={pierNumberY} v={writeNum(v)} />
      </g>
    );
  });
  const volcanoPath = `M${peak - 7} 10 L${peak} 2 L${peak + 7} 10 Z`;
  return (
    <>
      <rect x={Math.min(edge, out)} {...SHORE.land} width={Math.abs(edge - out)} />
      <path d={volcanoPath} {...SHORE.volcano} />
      {piers}
    </>
  );
}

const BOAT = {
  hull: { rx: 5.5, ry: 2.2, stroke: NO_OUTLINE },
  homeNumber: { color: INK.raised, size: 3.2 },
} as const;

/** A kora-kora seen from above at a pier tip, with its home number. */
export function Boat({ x, y, n, color }: { readonly x: number; readonly y: number; readonly n: number; readonly color: string }) {
  const homeNumberY = y + 1.3;
  return (
    <g>
      <ellipse cx={x} cy={y} {...BOAT.hull} fill={color} />
      <Num x={x} y={homeNumberY} v={writeNum(n)} {...BOAT.homeNumber} />
    </g>
  );
}

const FORTH_FLEET = {
  route: { stroke: INK.primary, strokeWidth: "0.5", strokeDasharray: "1.2 1" },
  landedBoat: { x: RIGHT - PIER - 6, color: INK.primary },
  beyond: { x: RIGHT - PIER - 6, y: 82, v: "…", color: INK.primary },
} as const;

/** Step 3 · Ternate's boats under f(n) = n: 1, 2, 3 to Tidore's berths shown, 4, 5, 6 on past the "…". */
export function ForthFleet() {
  const forthRoutes = map(TERNATE_BERTHS, (n) => {
    const to = hamid(n) <= 3 ? tidoreY(hamid(n)) : 80;
    const routeKey = `f${n}`;
    const routePath = `M${LEFT + PIER} ${ternateY(n)} L${RIGHT - PIER - 6} ${round(to, 2)}`;
    return <path key={routeKey} d={routePath} {...FORTH_FLEET.route} />;
  });
  const landedForth = map(
    filter(TERNATE_BERTHS, (n) => hamid(n) <= 3),
    (n) => <Boat key={n} {...FORTH_FLEET.landedBoat} y={tidoreY(hamid(n))} n={n} />,
  );
  return (
    <>
      {forthRoutes}
      {landedForth}
      <Num {...FORTH_FLEET.beyond} />
    </>
  );
}
