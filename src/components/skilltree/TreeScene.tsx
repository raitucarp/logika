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
      {STARS.map((st, i) => (
        <circle key={i} cx={st.x} cy={st.y} r={st.r} className={s.star({ bright: st.bright })} />
      ))}
      {RINGS.map((r, i) => (
        <circle key={r} cx={CENTRE.x} cy={CENTRE.y} r={r} className={s.ring({ major: i % 4 === 0 })} />
      ))}
      <circle cx={CENTRE.x} cy={CENTRE.y} r={OUTER_R + 40} className={s.rim()} />
      <circle cx={CENTRE.x} cy={CENTRE.y} r={HUB_R + 40} className={s.ring({ major: true })} />
      {CURRICULUM_LANES.map((lane, i) => {
        const { from } = sectorOf(lane);
        const seat = EMBLEM_SEATS[i];
        const reach = Math.min(seat.r, EMBLEM_SEATS[(i + EMBLEM_SEATS.length - 1) % EMBLEM_SEATS.length].r) - EMBLEM;
        const [a, b] = [polar(from, INNER_R - 90), polar(from, reach)];
        const at = polar(seat.angle, seat.r);
        return (
          <g key={lane.part}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={s.divider()} />
            <circle cx={at.x} cy={at.y} r={EMBLEM + 14} className={s.emblemGlow()} />
            <image
              href={partEmblem(lane.part)}
              x={at.x - EMBLEM}
              y={at.y - EMBLEM}
              width={EMBLEM * 2}
              height={EMBLEM * 2}
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#tree-emblem)"
              className={s.emblem()}
            />
            <circle cx={at.x} cy={at.y} r={EMBLEM} className={s.emblemRing()} />
            <circle cx={at.x} cy={at.y} r={EMBLEM + 6} className={s.emblemOuter()} />
            <path id={`realm-arc-${lane.part}`} d={`M ${at.x - NAME_R} ${at.y} A ${NAME_R} ${NAME_R} 0 0 1 ${at.x + NAME_R} ${at.y}`} fill="none" />
            <text className={s.realmName()}>
              <textPath href={`#realm-arc-${lane.part}`} startOffset="50%" textAnchor="middle">
                {catalogPartOf(lane.part)?.realmName ?? lane.part}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
});
