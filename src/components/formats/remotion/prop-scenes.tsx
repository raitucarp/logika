"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { Cross, arrowMidIn } from "./prop-scene-kit";
import { MiniGraph } from "./prop-scene-graph";
import { grow, type SceneArrow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const VIEW = "0 0 880 330";
const stallIds = ({ stalls }: StageLabels) => split(stalls ?? "", ",");
const at = (x: string, y: string, p: number, tone?: SceneArrow["tone"]): SceneArrow => ({ x, y, p, tone });

const LOOPS_SCENE_LOOP_PANEL = { y: 40, width: 240 } as const;

/** Babak 1: every stall loops (reflexive), some do (neither), none do (irreflexive). */
export function LoopsScene({ frame, t }: ActProps) {
  const [a, b, c] = take(stallIds(t), 3);
  const ids = [a, b, c];
  const panels = [
    {
      title: t.reflexiveTitle,
      stamp: t.reflexiveStamp,
      tone: "teal" as const,
      arrows: [at(a, b, 1), at(b, c, 1), ...map(ids, (s, i) => at(s, s, grow(frame, 10 + i * 12, 26 + i * 12), "teal"))],
    },
    {
      title: t.mixedTitle,
      stamp: t.mixedStamp,
      tone: "gold" as const,
      arrows: [at(a, b, 1), at(c, a, 1), at(a, a, grow(frame, 30, 46), "gold")],
    },
    {
      title: t.irreflexiveTitle,
      stamp: t.irreflexiveStamp,
      tone: "coral" as const,
      arrows: [at(a, b, 1), at(b, c, 1), at(c, a, 1)],
    },
  ];
  const loopPanels = map(panels, ({ title, arrows, stamp, tone }, i) => {
    const loopPanel = { uid: `loops-${i}`, x: 30 + i * 290, stampOpacity: grow(frame, 62 + i * 8, 74 + i * 8) };
    return (
      <MiniGraph
        key={title ?? i}
        {...loopPanel}
        ids={ids}
        arrows={arrows}
        {...LOOPS_SCENE_LOOP_PANEL}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  });
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      {loopPanels}
    </svg>
  );
}

const BACK_AND_FORTH_SCENE = {
  symmetricMap: { uid: "sym", x: 70, y: 30, width: 280 },
  antisymmetricMap: { uid: "anti", x: 530, y: 30, width: 280, stampTone: "gold" },
} as const;

/** Babak 2: every arrow gets a return arrow (symmetric) vs. a return arrow is refused (anti-symmetric). */
export function BackAndForthScene({ frame, t }: ActProps) {
  const [a, b, c] = take(stallIds(t), 3);
  const ids = [a, b, c];
  const cross = arrowMidIn(ids, b, a, 530, 30, 280);
  const symmetricMap = {
    arrows: [
      at(a, b, grow(frame, 5, 22)),
      at(b, a, grow(frame, 22, 40), "teal"),
      at(b, c, grow(frame, 42, 56)),
      at(c, b, grow(frame, 56, 72), "teal"),
    ],
    stampOpacity: grow(frame, 76, 88),
  } as const;
  const antisymmetricMap = {
    arrows: [
      at(a, b, grow(frame, 5, 22)),
      at(b, c, grow(frame, 14, 32)),
      { x: b, y: a, p: grow(frame, 38, 54), tone: "coral", isDashed: true },
      at(c, c, grow(frame, 70, 86), "teal"),
    ],
    stampOpacity: grow(frame, 88, 100),
  } as const;
  const refusedCrossP = grow(frame, 56, 64);
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      <MiniGraph {...BACK_AND_FORTH_SCENE.symmetricMap} ids={ids} {...symmetricMap} title={t.symmetricTitle} stamp={t.symmetricStamp} />
      <MiniGraph
        {...BACK_AND_FORTH_SCENE.antisymmetricMap}
        ids={ids}
        {...antisymmetricMap}
        title={t.antisymmetricTitle}
        stamp={t.antisymmetricStamp}
      />
      <Cross cx={cross.cx} cy={cross.cy} p={refusedCrossP} />
    </svg>
  );
}

const CHAINS_SCENE = {
  chainMap: { uid: "chain", x: 70, y: 30, width: 280, stampTone: "gold" },
  linkMap: { uid: "conn", x: 530, y: 30, width: 280 },
} as const;

/** Babak 3: a chain earns its shortcut (transitive); every two stalls are linked (connected). */
export function ChainsScene({ frame, t }: ActProps) {
  const ids = stallIds(t);
  const [a, b, c, d] = ids;
  const linkOrder: [string, string][] = [
    [a, b],
    [c, b],
    [a, c],
    [d, a],
    [b, d],
    [c, d],
  ];
  const drawnLinks = map(linkOrder, ([x, y], i) => at(x, y, grow(frame, 5 + i * 11, 16 + i * 11), "teal"));
  const chainMap = {
    arrows: [at(a, b, grow(frame, 5, 22)), at(b, c, grow(frame, 22, 40)), at(a, c, grow(frame, 48, 70), "gold")],
    stampOpacity: grow(frame, 74, 86),
  } as const;
  const linkMapStampOpacity = grow(frame, 80, 92);
  return (
    <svg viewBox={VIEW} style={FULL_SIZE}>
      <MiniGraph {...CHAINS_SCENE.chainMap} ids={[a, b, c]} {...chainMap} title={t.transitiveTitle} stamp={t.transitiveStamp} />
      <MiniGraph
        {...CHAINS_SCENE.linkMap}
        ids={ids}
        arrows={drawnLinks}
        title={t.connectedTitle}
        stamp={t.connectedStamp}
        stampOpacity={linkMapStampOpacity}
      />
    </svg>
  );
}
