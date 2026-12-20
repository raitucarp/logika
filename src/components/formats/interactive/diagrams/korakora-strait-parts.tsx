import React from "react";
import { filter, map, round } from "lodash-es";
import { TERNATE_BERTHS, TIDORE_BERTHS, hamid, writeNumber } from "@/components/assembly3d/sculpt-korakora-example";
import { INK, NO_OUTLINE, washOf } from "./inks";

interface RenderPierInput {
  ternateBerth: number;
  y: number;
}

const SAND = washOf(INK.gold, 18);

export const SEA = washOf(INK.secondary, 10);

/** Shore edges, pier tips, and the y of the i-th berth (0-based, top to bottom). */
export const LEFT = 24;

export const RIGHT = 96;

export const PIER = 7;

const by = (index: number) => 16 + index * 10.4;

export const ternateY = (berth: number) => by(berth - 1);

export const tidoreY = (z: number) => by(z + 2);

const NUMBER_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

interface NumberProps {
  readonly x: number;
  readonly y: number;
  readonly content: string;
  readonly color?: string;
  readonly size?: number;
}

export function Number({ x, y, content, color = INK.soft, size = 4 }: NumberProps) {
  return (
    <text x={x} y={y} {...NUMBER_LABEL} fontSize={size} fill={color}>
      {content}
    </text>
  );
}

const SHORE = {
  pier: { stroke: INK.soft, strokeWidth: "1.6" },
  land: { y: 4, height: 76, rx: 2, fill: SAND, stroke: INK.soft, strokeWidth: "0.6" },
  volcano: { fill: SAND, stroke: INK.soft, strokeWidth: "0.7" },
} as const;

const createTernateBerth = (ternateBerth: number) => ({ ternateBerth, y: ternateY(ternateBerth) });
const createTidoreBerth = (z: number) => ({ ternateBerth: z, y: tidoreY(z) });

interface ShoreProps {
  readonly side: "ternate" | "tidore";
}

/** A shore with its volcano and numbered piers: Ternate (berths 1 … 6) on the left, Tidore (−2 … 3) on the right. */
export function Shore({ side }: ShoreProps) {
  const isLeft = side === "ternate";
  const edge = isLeft ? LEFT : RIGHT;
  const out = isLeft ? 2 : 118;
  const peak = isLeft ? 11 : 109;
  const berths = isLeft ? map(TERNATE_BERTHS, createTernateBerth) : map(TIDORE_BERTHS, createTidoreBerth);
  const renderPier = ({ ternateBerth, y }: RenderPierInput) => {
    const pierPath = `M${edge} ${y} H${isLeft ? edge + PIER : edge - PIER}`;
    const labelX = isLeft ? edge - 6 : edge + 6;
    const pierNumberY = y + 1.4;
    return (
      <g key={ternateBerth}>
        <path d={pierPath} {...SHORE.pier} />
        <Number x={labelX} y={pierNumberY} content={writeNumber(ternateBerth)} />
      </g>
    );
  };
  const piers = map(berths, renderPier);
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

interface BoatProps {
  readonly x: number;
  readonly y: number;
  readonly homeBerth: number;
  readonly color: string;
}

/** A kora-kora seen from above at a pier tip, with its home number. */
export function Boat({ x, y, homeBerth, color }: BoatProps) {
  const homeNumberY = y + 1.3;
  return (
    <g>
      <ellipse cx={x} cy={y} {...BOAT.hull} fill={color} />
      <Number x={x} y={homeNumberY} content={writeNumber(homeBerth)} {...BOAT.homeNumber} />
    </g>
  );
}

const FORTH_FLEET = {
  route: { stroke: INK.primary, strokeWidth: "0.5", strokeDasharray: "1.2 1" },
  landedBoat: { x: RIGHT - PIER - 6, color: INK.primary },
  beyond: { x: RIGHT - PIER - 6, y: 82, content: "…", color: INK.primary },
} as const;

const renderForthRoute = (ternateBerth: number) => {
  const to = hamid(ternateBerth) <= 3 ? tidoreY(hamid(ternateBerth)) : 80;
  const routeKey = `f${ternateBerth}`;
  const routePath = `M${LEFT + PIER} ${ternateY(ternateBerth)} L${RIGHT - PIER - 6} ${round(to, 2)}`;
  return <path key={routeKey} d={routePath} {...FORTH_FLEET.route} />;
};
const isHamidBelowThree = (ternateBerth: number) => hamid(ternateBerth) <= 3;
const renderHomeBerth = (homeBerth: number) => (
  <Boat key={homeBerth} {...FORTH_FLEET.landedBoat} y={tidoreY(hamid(homeBerth))} homeBerth={homeBerth} />
);

/** Step 3 · Ternate's boats under f(n) = n: 1, 2, 3 to Tidore's berths shown, 4, 5, 6 on past the "…". */
export function ForthFleet() {
  const forthRoutes = map(TERNATE_BERTHS, renderForthRoute);
  const landedForth = map(filter(TERNATE_BERTHS, isHamidBelowThree), renderHomeBerth);
  return (
    <>
      {forthRoutes}
      {landedForth}
      <Number {...FORTH_FLEET.beyond} />
    </>
  );
}
