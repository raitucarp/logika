"use client";

import React, { memo } from "react";
import { range, map } from "lodash-es";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { CURRICULUM_LANES } from "@/lib/curriculum/graph";
import { CENTRE, OUTER_RADIUS, RINGS, TREE_WORLD } from "./geometry";
import { HUB_RADIUS } from "./emblem-seats";
import { EMBLEM_CLIP_ID, RealmEmblem } from "./RealmEmblem";
import { treeScene as treeSceneStyles } from "./TreeScene.styles";
import type { CurriculumLane } from "@/lib/curriculum/graph-types";

interface RenderStarDotInput {
  x: number;
  y: number;
  radius: number;
  bright: boolean;
}

const AURA_ID = "tree-aura";
const CLIP_BOX = { clipPathUnits: "objectBoundingBox" } as const;
const CLIP_CIRCLE = { cx: 0.5, cy: 0.5, r: 0.5 } as const;

const AURA_STOPS = { core: "0%", middle: "55%", edge: "100%" } as const;
const AURA = { cx: CENTRE.x, cy: CENTRE.y, r: OUTER_RADIUS + 120, fill: `url(#${AURA_ID})` } as const;
const RIM = { cx: CENTRE.x, cy: CENTRE.y, r: OUTER_RADIUS + 40 } as const;
const HUB_RING = {
  cx: CENTRE.x,
  cy: CENTRE.y,
  r: HUB_RADIUS + 40,
  className: treeSceneStyles.ring({ major: true }),
} as const;

/** An integer hash in [0, 1): identical on the server and in the browser, so the sky hydrates cleanly. */
const hash = (index: number, salt: number) => {
  const mixedBits = Math.imul((index + 1) * 374761393 + salt * 668265263, 1274126177);
  return ((mixedBits ^ (mixedBits >>> 15)) >>> 0) / 4294967296;
};

const createStar = (index: number) => ({
  x: Math.round(hash(index, 1) * TREE_WORLD.width),
  y: Math.round(hash(index, 2) * TREE_WORLD.height),
  radius: Math.round((0.6 + hash(index, 3) * 1.8) * 10) / 10,
  bright: hash(index, 4) > 0.86,
});
/** A fixed scatter of stars: the same sky on every visit. */
const STARS = map(range(320), createStar);

/** Every fourth orbit ring is drawn stronger. */
const MAJOR_RING_EVERY = 4;

const renderStarDot = ({ x, y, radius, bright: isBright }: RenderStarDotInput, starIndex: number) => (
  <circle key={starIndex} cx={x} cy={y} r={radius} className={treeSceneStyles.star({ bright: isBright })} />
);
const starDots = map(STARS, renderStarDot);

const renderOrbitRing = (ringRadius: number, ringIndex: number) => {
  const isMajor = ringIndex % MAJOR_RING_EVERY === 0;
  return (
    <circle
      key={ringRadius}
      cx={CENTRE.x}
      cy={CENTRE.y}
      r={ringRadius}
      className={treeSceneStyles.ring({ major: isMajor })}
    />
  );
};
const orbitRings = map(RINGS, renderOrbitRing);

const renderRealmEmblem = (lane: CurriculumLane, laneIndex: number) => (
  <RealmEmblem key={lane.part} lane={lane} laneIndex={laneIndex} />
);
const realmEmblems = map(CURRICULUM_LANES, renderRealmEmblem);

/** The aura's colours and the round cut of the emblems, named for the shapes below to use. */
const SceneDefinitions = () => (
  <defs>
    <radialGradient id={AURA_ID}>
      <stop offset={AURA_STOPS.core} className={treeSceneStyles.auraCore()} />
      <stop offset={AURA_STOPS.middle} className={treeSceneStyles.auraMid()} />
      <stop offset={AURA_STOPS.edge} className={treeSceneStyles.auraEdge()} />
    </radialGradient>
    <clipPath id={EMBLEM_CLIP_ID} {...CLIP_BOX}>
      <circle {...CLIP_CIRCLE} />
    </clipPath>
  </defs>
);

const TreeSceneForTreeScene = function () {
  return (
    <svg
      width={TREE_WORLD.width}
      height={TREE_WORLD.height}
      className={treeSceneStyles.svg()}
      aria-hidden={IS_HIDDEN_FROM_READERS}
    >
      <SceneDefinitions />
      <circle {...AURA} />
      {starDots}
      {orbitRings}
      <circle {...RIM} className={treeSceneStyles.rim()} />
      <circle {...HUB_RING} />
      {realmEmblems}
    </svg>
  );
};

/** The night behind the tree: stars, orbit rings, realm borders and each realm's emblem on the rim. */
export const TreeScene = memo(TreeSceneForTreeScene);
