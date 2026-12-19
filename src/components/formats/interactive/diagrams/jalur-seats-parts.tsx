import React from "react";
import { map, range, round } from "lodash-es";
import { clanHue, clanShape, markPath } from "@/components/formats/labs/pal-clans";
import { INK, NO_OUTLINE, washOf } from "./inks";

const WOOD = washOf(INK.gold, 16);

const WATER = washOf(INK.secondary, 14);

export const SEATS = 16;

const X0 = 16;

const PITCH = 5.6;

export const HULL_Y = 30;

export const POSTS = 18;

const POST_X0 = 9;

const POST_PITCH = 6;

export const sx = (s: number) => round(X0 + (s - 1) * PITCH + PITCH / 2, 2);

export const px = (k: number) => round(POST_X0 + (k - 1) * POST_PITCH, 2);

const NUM_LABEL = { textAnchor: "middle", fontWeight: "bold", stroke: NO_OUTLINE } as const;

export function Num({
  x,
  y,
  v,
  color = INK.soft,
  size = 3.4,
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

const MARK_STAMP = { fillRule: "evenodd", stroke: INK.soft, strokeWidth: "0.4" } as const;

export function Mark({ x, y, n, r = 2.2 }: { readonly x: number; readonly y: number; readonly n: number; readonly r?: number }) {
  const stampTransform = `translate(${x} ${y})`;
  return <path d={markPath(clanShape(n), r)} transform={stampTransform} fill={clanHue(n)} {...MARK_STAMP} />;
}

const HULL = {
  river: { x: 2, y: 18, width: 116, height: 30, rx: 3, fill: WATER, stroke: NO_OUTLINE },
  hull: { fill: WOOD, stroke: INK.soft, strokeWidth: "1.3" },
  prow: { d: `M${X0 - 9} ${HULL_Y} L${X0 - 13} ${HULL_Y - 8}`, stroke: INK.gold, strokeWidth: "1.4" },
  bowHead: { cx: X0 - 5, cy: HULL_Y - 11, r: 1.6, stroke: INK.soft, strokeWidth: "0.8" },
  bowBody: {
    d: `M${X0 - 5} ${HULL_Y - 9.4} V${HULL_Y - 3} M${X0 - 8} ${HULL_Y - 9} L${X0 - 5} ${HULL_Y - 7} L${X0 - 2} ${HULL_Y - 10}`,
    stroke: INK.soft,
    strokeWidth: "0.8",
  },
  drum: { cy: HULL_Y, rx: 2.2, ry: 2.8, fill: INK.primary, fillOpacity: 0.5, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** The river and the long hull with its prow, Ujang at the bow and Sari's drum at the stern. */
export function Hull() {
  const right = X0 + SEATS * PITCH;
  const hullPath = `M${X0 - 9} ${HULL_Y} Q${X0} ${HULL_Y - 7} ${X0 + 4} ${HULL_Y - 6} H${right - 4} Q${right} ${HULL_Y - 7} ${right + 7} ${HULL_Y} Q${right} ${HULL_Y + 7} ${right - 4} ${HULL_Y + 6} H${X0 + 4} Q${X0} ${HULL_Y + 7} ${X0 - 9} ${HULL_Y} Z`;
  const drumCx = right + 1;
  return (
    <>
      <rect {...HULL.river} />
      <path d={hullPath} {...HULL.hull} />
      <path {...HULL.prow} />
      <circle {...HULL.bowHead} />
      <path {...HULL.bowBody} />
      <ellipse cx={drumCx} {...HULL.drum} />
    </>
  );
}

const THWARTS = {
  thwart: { stroke: INK.soft, strokeWidth: "0.7" },
  seatNumber: { y: HULL_Y + 11 },
} as const;

/** Sixteen thwarts across the hull, numbered from the bow. */
export function Thwarts() {
  const thwarts = map(range(1, SEATS + 1), (s) => {
    const thwartPath = `M${sx(s)} ${HULL_Y - 4.5} V${HULL_Y + 4.5}`;
    return (
      <g key={s}>
        <path d={thwartPath} {...THWARTS.thwart} />
        <Num x={sx(s)} {...THWARTS.seatNumber} v={s} />
      </g>
    );
  });
  return <>{thwarts}</>;
}
