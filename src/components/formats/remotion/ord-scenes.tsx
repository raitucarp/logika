"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { MiniGraph, TONE_HEX, grow, type SceneArrow } from "./prop-scene-kit";

export interface OrdSceneProps {
  frame: number;
  t: Record<string, string>;
}

export const ORD_VIEW = "0 0 880 330";
const stoneIds = (t: Record<string, string>) => take(split(t.stones ?? "", ","), 3);
const at = (x: string, y: string, p: number, tone?: SceneArrow["tone"]): SceneArrow => ({ x, y, p, tone });
const loops = (ids: string[], p: number, tone: SceneArrow["tone"] = "teal") => map(ids, (s) => at(s, s, p, tone));

/** Babak 1: preorder (two stones climb to each other) → partial order (two stones apart) → linear order. */
export function TaxonomyScene({ frame, t }: OrdSceneProps) {
  const ids = stoneIds(t);
  const [a, b, c] = ids;
  const panels = [
    {
      title: t.preorderTitle, stamp: t.preorderStamp, tone: "gold" as const,
      arrows: [...loops(ids, grow(frame, 4, 18)), at(a, b, grow(frame, 10, 24)), at(b, a, grow(frame, 24, 38), "coral"), at(a, c, 1), at(b, c, 1)],
    },
    {
      title: t.partialTitle, stamp: t.partialStamp, tone: "teal" as const,
      arrows: [...loops(ids, grow(frame, 24, 38)), at(a, b, grow(frame, 30, 44)), at(a, c, grow(frame, 38, 52))],
    },
    {
      title: t.linearTitle, stamp: t.linearStamp, tone: "coral" as const,
      arrows: [...loops(ids, grow(frame, 44, 58)), at(a, b, grow(frame, 50, 62)), at(b, c, grow(frame, 56, 68)), at(a, c, grow(frame, 62, 76), "gold")],
    },
  ];
  return (
    <svg viewBox={ORD_VIEW} style={{ width: "100%", height: "100%" }}>
      {map(panels, (p, i) => (
        <MiniGraph
          key={p.title ?? i}
          uid={`ord-tax-${i}`}
          ids={ids}
          arrows={p.arrows}
          x={30 + i * 290}
          y={40}
          width={240}
          title={p.title}
          stamp={p.stamp}
          stampTone={p.tone}
          stampOpacity={grow(frame, 70 + i * 10, 82 + i * 10)}
        />
      ))}
    </svg>
  );
}

/** Babak 3: strict < and non-strict ≤ on the same stones; the loops of Id_A are added and taken away. */
export function StrictScene({ frame, t }: OrdSceneProps) {
  const ids = stoneIds(t);
  const [a, b, c] = ids;
  const strictArrows = [at(a, b, grow(frame, 4, 18)), at(b, c, grow(frame, 10, 24)), at(a, c, grow(frame, 16, 30), "gold")];
  const addP = grow(frame, 30, 44);
  const removeP = grow(frame, 66, 80);
  return (
    <svg viewBox={ORD_VIEW} style={{ width: "100%", height: "100%" }}>
      <MiniGraph uid="ord-strict" ids={ids} arrows={strictArrows} x={60} y={30} width={270} title={t.strictTitle}
        stamp={t.strictStamp} stampTone="coral" stampOpacity={grow(frame, 82, 94)} />
      <MiniGraph uid="ord-loose" ids={ids} arrows={[...strictArrows, ...loops(ids, grow(frame, 40, 62))]} x={550} y={30} width={270}
        title={t.nonStrictTitle} stamp={t.nonStrictStamp} stampTone="teal" stampOpacity={grow(frame, 82, 94)} />
      <g opacity={addP} transform={`translate(440, ${120 - 10 * (1 - addP)})`}>
        <path d="M-70 0 H62 M52 -9 L66 0 L52 9" stroke={TONE_HEX.teal} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <text y={-16} textAnchor="middle" fill={TONE_HEX.teal} fontSize="19" fontWeight="bold">{t.addIdTag}</text>
      </g>
      <g opacity={removeP} transform={`translate(440, ${200 + 10 * (1 - removeP)})`}>
        <path d="M70 0 H-62 M-52 -9 L-66 0 L-52 9" stroke={TONE_HEX.coral} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <text y={30} textAnchor="middle" fill={TONE_HEX.coral} fontSize="19" fontWeight="bold">{t.removeIdTag}</text>
      </g>
    </svg>
  );
}
