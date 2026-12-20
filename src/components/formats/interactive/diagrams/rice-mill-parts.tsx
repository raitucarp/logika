import React from "react";
import { map, round, times } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

export type Point = readonly [number, number];

const SACK = {
  body: { stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.gold, 22) },
  neck: { stroke: INK.soft, strokeWidth: "1.4" },
} as const;

interface SackProps {
  readonly at: Point;
}

/** A sack of padi seen from the front: a round body with a tied neck. */
export function Sack({ at: [x, y] }: SackProps) {
  const bodyPath = `M${x - 6} ${y} Q${x - 8} ${y - 10} ${x - 2} ${y - 13} L${x + 2} ${y - 13} Q${x + 8} ${y - 10} ${x + 6} ${y} Z`;
  const neckPath = `M${x - 2.5} ${y - 13} L${x} ${y - 16} L${x + 2.5} ${y - 13}`;
  return (
    <g>
      <path d={bodyPath} {...SACK.body} />
      <path d={neckPath} {...SACK.neck} />
    </g>
  );
}

const BAKUL = {
  basket: { stroke: INK.soft, strokeWidth: "1.6" },
  band: { stroke: INK.soft, strokeWidth: "0.8" },
} as const;

interface BakulProps {
  readonly at: Point;
  readonly isFull?: boolean;
}

/** A bakul seen from the front: a basket wider at the rim; `isFull` heaps rice in it. */
export function Bakul({ at: [x, y], isFull = false }: BakulProps) {
  const heapPath = `M${x - 7} ${y - 10} Q${x} ${y - 17} ${x + 7} ${y - 10}`;
  const riceHeap = isFull ? <path d={heapPath} fill={INK.gold} stroke={NO_OUTLINE} /> : null;
  const basketPath = `M${x - 8} ${y - 10} L${x - 5} ${y} H${x + 5} L${x + 8} ${y - 10} Z`;
  const bandPath = `M${x - 6.5} ${y - 5} H${x + 6.5}`;
  return (
    <g>
      {riceHeap}
      <path d={basketPath} {...BAKUL.basket} />
      <path d={bandPath} {...BAKUL.band} />
    </g>
  );
}

const CHUTE_SLIDE = { strokeWidth: "2.2" } as const;

interface ChuteProps {
  readonly from: Point;
  readonly to: Point;
  readonly color?: string;
  readonly isDashed?: boolean;
}

/** A chute from a sack (above) to a bakul (below). */
export function Chute({ from, to, color = INK.secondary, isDashed = false }: ChuteProps) {
  const chuteDash = isDashed ? "3 2.5" : undefined;
  const slidePath = `M${from[0]} ${from[1]} C${from[0]} ${from[1] + 14} ${to[0]} ${to[1] - 16} ${to[0]} ${to[1]}`;
  return <path d={slidePath} stroke={color} {...CHUTE_SLIDE} strokeDasharray={chuteDash} />;
}

const WHEEL = {
  spoke: { stroke: INK.soft, strokeWidth: "1.6" },
  water: { d: "M4 66 Q22 62 40 66 T76 66", stroke: INK.secondary, strokeWidth: "1.8" },
  rim: { stroke: INK.soft, strokeWidth: "2" },
  house: { x: 70, y: 28, width: 34, height: 34, stroke: INK.soft, strokeWidth: "1.8", fill: washOf(INK.soft, 14) },
  roof: { d: "M66 28 L87 12 L108 28", stroke: INK.soft, strokeWidth: "1.8" },
  lift: { d: "M87 4 V18 M83 14 L87 18 L91 14", stroke: INK.gold, strokeWidth: "1.8" },
  outflow: { d: "M104 52 H116 M112 48 L116 52 L112 56", stroke: INK.gold, strokeWidth: "1.8" },
} as const;

export function Wheel() {
  const [centerX, centerY, radius] = [40, 40, 22];
  const renderSpoke = (index: number) => {
    const angle = (index * Math.PI) / 3;
    const spokePath = `M${centerX} ${centerY} L${round(centerX + Math.cos(angle) * (radius + 5), 2)} ${round(centerY + Math.sin(angle) * (radius + 5), 2)}`;
    return <path key={index} d={spokePath} {...WHEEL.spoke} />;
  };
  const spokes = times(6, renderSpoke);
  return (
    <>
      <path {...WHEEL.water} />
      <circle cx={centerX} cy={centerY} r={radius} {...WHEEL.rim} />
      {spokes}
      <rect {...WHEEL.house} />
      <path {...WHEEL.roof} />
      <path {...WHEEL.lift} />
      <path {...WHEEL.outflow} />
    </>
  );
}

export const SACKS: Point[] = [
  [22, 30],
  [48, 30],
  [74, 30],
  [100, 30],
];

export const BAKULS: Point[] = [
  [16, 74],
  [38, 74],
  [60, 74],
  [82, 74],
  [104, 74],
];

const RACK_FRAME = { d: "M8 32 H112 M12 32 V76 M108 32 V76 M6 76 H114", stroke: INK.soft, strokeWidth: "2" } as const;

const renderSack = (sack: Point) => <Sack key={sack[0]} at={sack} />;

export function Rack() {
  const sacks = map(SACKS, renderSack);
  return (
    <>
      <path {...RACK_FRAME} />
      {sacks}
    </>
  );
}
