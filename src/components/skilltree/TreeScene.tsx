"use client";

import React, { memo } from "react";
import { range } from "lodash-es";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { CURRICULUM_LANES } from "@/lib/curriculum/graph";
import { CENTRE, HUB_R, OUTER_R, RINGS, TREE_WORLD } from "./geometry";
import { EMBLEM_CLIP_ID, RealmEmblem } from "./RealmEmblem";
import { treeScene as s } from "./TreeScene.styles";

const AURA_ID = "tree-aura";
const CLIP_BOX = { clipPathUnits: "objectBoundingBox" } as const;
const CLIP_CIRCLE = { cx: 0.5, cy: 0.5, r: 0.5 } as const;

const AURA_STOPS = { core: "0%", middle: "55%", edge: "100%" } as const;
const AURA = { cx: CENTRE.x, cy: CENTRE.y, r: OUTER_R + 120, fill: `url(#${AURA_ID})` } as const;
const RIM = { cx: CENTRE.x, cy: CENTRE.y, r: OUTER_R + 40 } as const;
const HUB_RING = { cx: CENTRE.x, cy: CENTRE.y, r: HUB_R + 40, className: s.ring({ major: true }) } as const;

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

/** Every fourth orbit ring is drawn stronger. */
const MAJOR_RING_EVERY = 4;
const starDots = STARS.map(({ x, y, r, bright: isBright }, starIndex) => (
  <circle key={starIndex} cx={x} cy={y} r={r} className={s.star({ bright: isBright })} />
));
const orbitRings = RINGS.map((ringRadius, ringIndex) => {
  const isMajor = ringIndex % MAJOR_RING_EVERY === 0;
  return <circle key={ringRadius} cx={CENTRE.x} cy={CENTRE.y} r={ringRadius} className={s.ring({ major: isMajor })} />;
});
const realmEmblems = CURRICULUM_LANES.map((lane, laneIndex) => (
  <RealmEmblem key={lane.part} lane={lane} laneIndex={laneIndex} />
));

/** The aura's colours and the round cut of the emblems, named for the shapes below to use. */
const SceneDefinitions = () => (
  <defs>
    <radialGradient id={AURA_ID}>
      <stop offset={AURA_STOPS.core} className={s.auraCore()} />
      <stop offset={AURA_STOPS.middle} className={s.auraMid()} />
      <stop offset={AURA_STOPS.edge} className={s.auraEdge()} />
    </radialGradient>
    <clipPath id={EMBLEM_CLIP_ID} {...CLIP_BOX}>
      <circle {...CLIP_CIRCLE} />
    </clipPath>
  </defs>
);

/** The night behind the tree: stars, orbit rings, realm borders and each realm's emblem on the rim. */
export const TreeScene = memo(function TreeScene() {
  return (
    <svg width={TREE_WORLD.w} height={TREE_WORLD.h} className={s.svg()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <SceneDefinitions />
      <circle {...AURA} />
      {starDots}
      {orbitRings}
      <circle {...RIM} className={s.rim()} />
      <circle {...HUB_RING} />
      {realmEmblems}
    </svg>
  );
});
