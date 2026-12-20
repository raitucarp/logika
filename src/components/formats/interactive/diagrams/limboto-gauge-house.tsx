import { map } from "lodash-es";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import { INK, washOf } from "./inks";
import { X, Y, Label } from "./limboto-gauge-parts";

const HOUSE = {
  stilt: { stroke: INK.soft, strokeWidth: "0.7" },
  walls: { x: 12, width: 24, height: 9, fill: washOf(INK.gold, 18), stroke: INK.soft, strokeWidth: "0.8" },
  roof: { stroke: INK.soft, strokeWidth: "0.9" },
  rope: { stroke: INK.primary, strokeWidth: "0.7", strokeDasharray: "1.6 1.2" },
} as const;

/** Step 4 · the stilt house whose floor stands at tanda 2, a rope from its floor to the post. */
export function House() {
  const floorY = Y(2);
  const renderStilt = (x: number) => {
    const stiltPath = `M${x} ${floorY} V80`;
    return <path key={x} d={stiltPath} {...HOUSE.stilt} />;
  };
  const stilts = map([14, 24, 34], renderStilt);
  const wallsY = floorY - 9;
  const roofPath = `M10 ${floorY - 9} L24 ${floorY - 16} L38 ${floorY - 9}`;
  const ropePath = `M36 ${floorY} H${X - 3}`;
  return (
    <>
      {stilts}
      <rect {...HOUSE.walls} y={wallsY} />
      <path d={roofPath} {...HOUSE.roof} />
      <path d={ropePath} {...HOUSE.rope} />
    </>
  );
}

const KERAMBA = {
  cage: {
    y: Y(0) + 1.4,
    width: 4,
    height: 6,
    fill: "none",
    stroke: INK.soft,
    strokeWidth: "0.35",
    strokeDasharray: "0.8 0.6",
  },
  raft: {
    x: 86,
    y: Y(0) - 1,
    width: 22,
    height: 2.4,
    fill: INK.gold,
    fillOpacity: "0.5",
    stroke: INK.soft,
    strokeWidth: "0.5",
  },
  halfPole: { stroke: INK.secondary, strokeWidth: "2" },
  thirdPole: { stroke: INK.gold, strokeWidth: "2" },
  halfLabel: { y: Y(1 / 2) + 1.4, content: fractionText(fraction(1, 2)), color: INK.secondary, anchor: "start" },
  sumLabel: { y: Y(5 / 6) + 1.4, content: fractionText(fraction(5, 6)), color: INK.gold, anchor: "start" },
} as const;

const renderCage = (x: number) => {
  const cageX = x - 2;
  return <rect key={x} x={cageX} {...KERAMBA.cage} />;
};

/** Step 5 · Arfan's keramba and its adding pole: 1/2 in teal, then 1/3 more in gold, ending at 5/6. */
export function Keramba() {
  const pixels = 100;
  const cages = map([88, 97, 106], renderCage);
  const halfPolePath = `M${pixels} ${Y(0)} V${Y(1 / 2)}`;
  const thirdPolePath = `M${pixels} ${Y(1 / 2)} V${Y(5 / 6)}`;
  const halfLabelX = pixels + 3;
  const sumLabelX = pixels + 3;
  return (
    <>
      <rect {...KERAMBA.raft} />
      {cages}
      <path d={halfPolePath} {...KERAMBA.halfPole} />
      <path d={thirdPolePath} {...KERAMBA.thirdPole} />
      <Label x={halfLabelX} {...KERAMBA.halfLabel} />
      <Label x={sumLabelX} {...KERAMBA.sumLabel} />
    </>
  );
}
