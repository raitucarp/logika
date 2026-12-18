"use client";

import React, { memo } from "react";
import { range } from "lodash-es";
import { CURRICULUM_LANES, catalogPartOf } from "@/lib/curriculum/graph";
import { CENTRE, EMBLEM, EMBLEM_SEATS, HUB_R, INNER_R, OUTER_R, RINGS, TREE_WORLD, polar, sectorOf } from "./geometry";
import { partEmblem } from "./realm-look";
import { treeScene as s } from "./TreeScene.styles";

/** The realm name runs along the top of its emblem, like an inscription on a medal. */
const NAME_R = EMBLEM + 20;
/** An integer hash in [0, 1): identical on the server and in the browser, so the sky hydrates cleanly. */
const hash = (i: number, n: number) => {
  const a = Math.imul((i + 1) * 374761393 + n * 668265263, 1274126177);
  return ((a ^ (a >>> 15)) >>> 0) / 4294967296;
};
/** A fixed scatter of stars: the same sky on every visit. */
const STARS = range(320).map((i) => ({
  x: Math.round(hash(i, 1) * TREE_WORLD.w),
  y: Math.round(hash(i, 2) * TREE_WORLD.h),
  r: Math.round((0.6 + hash(i, 3) * 1.8) * 10) / 10,
  bright: hash(i, 4) > 0.86,
}));

type Lane = (typeof CURRICULUM_LANES)[number];

/** One realm on the rim: the border before it, its emblem in a glow and rings, and its name arched above. */
function RealmEmblem({ lane, laneIndex }: { readonly lane: Lane; readonly laneIndex: number }) {
  const { part } = lane;
  const { from } = sectorOf(lane);
  const seat = EMBLEM_SEATS[laneIndex];
  const previousSeat = EMBLEM_SEATS[(laneIndex + EMBLEM_SEATS.length - 1) % EMBLEM_SEATS.length];
  const borderReach = Math.min(seat.r, previousSeat.r) - EMBLEM;
  const borderStart = polar(from, INNER_R - 90);
  const borderEnd = polar(from, borderReach);
  const { x, y } = polar(seat.angle, seat.r);
  const arcId = `realm-arc-${part}`;
  const arcPath = `M ${x - NAME_R} ${y} A ${NAME_R} ${NAME_R} 0 0 1 ${x + NAME_R} ${y}`;
  const realmName = catalogPartOf(part)?.realmName ?? part;
  return (
    <g>
      <line x1={borderStart.x} y1={borderStart.y} x2={borderEnd.x} y2={borderEnd.y} className={s.divider()} />
      <circle cx={x} cy={y} r={EMBLEM + 14} className={s.emblemGlow()} />
      <image
        href={partEmblem(part)}
        x={x - EMBLEM}
        y={y - EMBLEM}
        width={EMBLEM * 2}
        height={EMBLEM * 2}
        preserveAspectRatio="xMidYMid slice"
        clipPath="url(#tree-emblem)"
        className={s.emblem()}
      />
      <circle cx={x} cy={y} r={EMBLEM} className={s.emblemRing()} />
      <circle cx={x} cy={y} r={EMBLEM + 6} className={s.emblemOuter()} />
      <path id={arcId} d={arcPath} fill="none" />
      <text className={s.realmName()}>
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          {realmName}
        </textPath>
      </text>
    </g>
  );
}

/** Every fourth orbit ring is drawn stronger. */
const MAJOR_RING_EVERY = 4;
const starDots = STARS.map(({ x, y, r, bright: isBright }, starIndex) => (
  <circle key={starIndex} cx={x} cy={y} r={r} className={s.star({ bright: isBright })} />
));
const orbitRings = RINGS.map((ringRadius, ringIndex) => (
  <circle
    key={ringRadius}
    cx={CENTRE.x}
    cy={CENTRE.y}
    r={ringRadius}
    className={s.ring({ major: ringIndex % MAJOR_RING_EVERY === 0 })}
  />
));
const realmEmblems = CURRICULUM_LANES.map((lane, laneIndex) => (
  <RealmEmblem key={lane.part} lane={lane} laneIndex={laneIndex} />
));

/** The night behind the tree: stars, orbit rings, realm borders and each realm's emblem on the rim. */
export const TreeScene = memo(function TreeScene() {
  return (
    <svg width={TREE_WORLD.w} height={TREE_WORLD.h} className={s.svg()} aria-hidden>
      <defs>
        <radialGradient id="tree-aura">
          <stop offset="0%" className={s.auraCore()} />
          <stop offset="55%" className={s.auraMid()} />
          <stop offset="100%" className={s.auraEdge()} />
        </radialGradient>
        <clipPath id="tree-emblem" clipPathUnits="objectBoundingBox">
          <circle cx={0.5} cy={0.5} r={0.5} />
        </clipPath>
      </defs>
      <circle cx={CENTRE.x} cy={CENTRE.y} r={OUTER_R + 120} fill="url(#tree-aura)" />
      {starDots}
      {orbitRings}
      <circle cx={CENTRE.x} cy={CENTRE.y} r={OUTER_R + 40} className={s.rim()} />
      <circle cx={CENTRE.x} cy={CENTRE.y} r={HUB_R + 40} className={s.ring({ major: true })} />
      {realmEmblems}
    </svg>
  );
});
