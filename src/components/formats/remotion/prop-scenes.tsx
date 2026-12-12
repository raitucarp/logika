"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { Cross, MiniGraph, arrowMidIn, grow, type SceneArrow } from "./prop-scene-kit";

export interface PropSceneProps {
  frame: number;
  t: Record<string, string>;
}

const VIEW = "0 0 880 330";
const stallIds = (t: Record<string, string>) => split(t.stalls ?? "", ",");
const at = (x: string, y: string, p: number, tone?: SceneArrow["tone"]): SceneArrow => ({ x, y, p, tone });

/** Babak 1: every stall loops (reflexive), some do (neither), none do (irreflexive). */
export function LoopsScene({ frame, t }: PropSceneProps) {
  const [a, b, c] = take(stallIds(t), 3);
  const ids = [a, b, c];
  const panels = [
    {
      title: t.reflexiveTitle, stamp: t.reflexiveStamp, tone: "teal" as const,
      arrows: [at(a, b, 1), at(b, c, 1), ...map(ids, (s, i) => at(s, s, grow(frame, 10 + i * 12, 26 + i * 12), "teal"))],
    },
    {
      title: t.mixedTitle, stamp: t.mixedStamp, tone: "gold" as const,
      arrows: [at(a, b, 1), at(c, a, 1), at(a, a, grow(frame, 30, 46), "gold")],
    },
    {
      title: t.irreflexiveTitle, stamp: t.irreflexiveStamp, tone: "coral" as const,
      arrows: [at(a, b, 1), at(b, c, 1), at(c, a, 1)],
    },
  ];
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      {map(panels, (p, i) => (
        <MiniGraph
          key={p.title ?? i}
          uid={`loops-${i}`}
          ids={ids}
          arrows={p.arrows}
          x={30 + i * 290}
          y={40}
          width={240}
          title={p.title}
          stamp={p.stamp}
          stampTone={p.tone}
          stampOpacity={grow(frame, 62 + i * 8, 74 + i * 8)}
        />
      ))}
    </svg>
  );
}

/** Babak 2: every arrow gets a return arrow (symmetric) vs. a return arrow is refused (anti-symmetric). */
export function BackAndForthScene({ frame, t }: PropSceneProps) {
  const [a, b, c] = take(stallIds(t), 3);
  const ids = [a, b, c];
  const cross = arrowMidIn(ids, b, a, 530, 30, 280);
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      <MiniGraph
        uid="sym"
        ids={ids}
        arrows={[at(a, b, grow(frame, 5, 22)), at(b, a, grow(frame, 22, 40), "teal"), at(b, c, grow(frame, 42, 56)), at(c, b, grow(frame, 56, 72), "teal")]}
        x={70}
        y={30}
        width={280}
        title={t.symmetricTitle}
        stamp={t.symmetricStamp}
        stampOpacity={grow(frame, 76, 88)}
      />
      <MiniGraph
        uid="anti"
        ids={ids}
        arrows={[
          at(a, b, grow(frame, 5, 22)),
          at(b, c, grow(frame, 14, 32)),
          { x: b, y: a, p: grow(frame, 38, 54), tone: "coral", dashed: true },
          at(c, c, grow(frame, 70, 86), "teal"),
        ]}
        x={530}
        y={30}
        width={280}
        title={t.antisymmetricTitle}
        stamp={t.antisymmetricStamp}
        stampTone="gold"
        stampOpacity={grow(frame, 88, 100)}
      />
      <Cross cx={cross.cx} cy={cross.cy} p={grow(frame, 56, 64)} />
    </svg>
  );
}

/** Babak 3: a chain earns its shortcut (transitive); every two stalls are linked (connected). */
export function ChainsScene({ frame, t }: PropSceneProps) {
  const ids = stallIds(t);
  const [a, b, c, d] = ids;
  const linkOrder: [string, string][] = [[a, b], [c, b], [a, c], [d, a], [b, d], [c, d]];
  return (
    <svg viewBox={VIEW} style={{ width: "100%", height: "100%" }}>
      <MiniGraph
        uid="chain"
        ids={[a, b, c]}
        arrows={[at(a, b, grow(frame, 5, 22)), at(b, c, grow(frame, 22, 40)), at(a, c, grow(frame, 48, 70), "gold")]}
        x={70}
        y={30}
        width={280}
        title={t.transitiveTitle}
        stamp={t.transitiveStamp}
        stampTone="gold"
        stampOpacity={grow(frame, 74, 86)}
      />
      <MiniGraph
        uid="conn"
        ids={ids}
        arrows={map(linkOrder, ([x, y], i) => at(x, y, grow(frame, 5 + i * 11, 16 + i * 11), "teal"))}
        x={530}
        y={30}
        width={280}
        title={t.connectedTitle}
        stamp={t.connectedStamp}
        stampOpacity={grow(frame, 80, 92)}
      />
    </svg>
  );
}
