import React from "react";
import { map, round, times } from "lodash-es";
import { INK, NO_OUTLINE, washOf } from "./inks";

export type Pt = readonly [number, number];

const SACK = {
  body: { stroke: INK.soft, strokeWidth: "1.6", fill: washOf(INK.gold, 22) },
  neck: { stroke: INK.soft, strokeWidth: "1.4" },
} as const;

/** A sack of padi seen from the front: a round body with a tied neck. */
export function Sack({ at: [x, y] }: { readonly at: Pt }) {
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

/** A bakul seen from the front: a basket wider at the rim; `isFull` heaps rice in it. */
export function Bakul({ at: [x, y], isFull = false }: { readonly at: Pt; readonly isFull?: boolean }) {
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

/** A chute from a sack (above) to a bakul (below). */
export function Chute({
  p,
  q,
  color = INK.secondary,
  isDashed = false,
}: {
  readonly p: Pt;
  readonly q: Pt;
  readonly color?: string;
  readonly isDashed?: boolean;
}) {
  const chuteDash = isDashed ? "3 2.5" : undefined;
  const slidePath = `M${p[0]} ${p[1]} C${p[0]} ${p[1] + 14} ${q[0]} ${q[1] - 16} ${q[0]} ${q[1]}`;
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
  const [cx, cy, r] = [40, 40, 22];
  const spokes = times(6, (i) => {
    const a = (i * Math.PI) / 3;
    const spokePath = `M${cx} ${cy} L${round(cx + Math.cos(a) * (r + 5), 2)} ${round(cy + Math.sin(a) * (r + 5), 2)}`;
    return <path key={i} d={spokePath} {...WHEEL.spoke} />;
  });
  return (
    <>
      <path {...WHEEL.water} />
      <circle cx={cx} cy={cy} r={r} {...WHEEL.rim} />
      {spokes}
      <rect {...WHEEL.house} />
      <path {...WHEEL.roof} />
      <path {...WHEEL.lift} />
      <path {...WHEEL.outflow} />
    </>
  );
}

export const SACKS: Pt[] = [
  [22, 30],
  [48, 30],
  [74, 30],
  [100, 30],
];

export const BAKULS: Pt[] = [
  [16, 74],
  [38, 74],
  [60, 74],
  [82, 74],
  [104, 74],
];

const RACK_FRAME = { d: "M8 32 H112 M12 32 V76 M108 32 V76 M6 76 H114", stroke: INK.soft, strokeWidth: "2" } as const;

export function Rack() {
  const sacks = map(SACKS, (p) => <Sack key={p[0]} at={p} />);
  return (
    <>
      <path {...RACK_FRAME} />
      {sacks}
    </>
  );
}
