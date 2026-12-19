"use client";

import React from "react";
import { map, split, take } from "lodash-es";
import { MiniGraph } from "./prop-scene-graph";
import { TONE_HEX, grow, type SceneArrow } from "./prop-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

export const ORD_VIEW = "0 0 880 330";
const stoneIds = ({ stones }: StageLabels) => take(split(stones ?? "", ","), 3);
const at = (x: string, y: string, p: number, tone?: SceneArrow["tone"]): SceneArrow => ({ x, y, p, tone });
const loops = (ids: string[], p: number, tone: SceneArrow["tone"] = "teal") => map(ids, (s) => at(s, s, p, tone));

const TAXONOMY_SCENE_TAXONOMY_PANEL = { y: 40, width: 240 } as const;

/** Babak 1: preorder (two stones climb to each other) → partial order (two stones apart) → linear order. */
export function TaxonomyScene({ frame, t }: ActProps) {
  const ids = stoneIds(t);
  const [a, b, c] = ids;
  const panels = [
    {
      title: t.preorderTitle,
      stamp: t.preorderStamp,
      tone: "gold" as const,
      arrows: [
        ...loops(ids, grow(frame, 4, 18)),
        at(a, b, grow(frame, 10, 24)),
        at(b, a, grow(frame, 24, 38), "coral"),
        at(a, c, 1),
        at(b, c, 1),
      ],
    },
    {
      title: t.partialTitle,
      stamp: t.partialStamp,
      tone: "teal" as const,
      arrows: [...loops(ids, grow(frame, 24, 38)), at(a, b, grow(frame, 30, 44)), at(a, c, grow(frame, 38, 52))],
    },
    {
      title: t.linearTitle,
      stamp: t.linearStamp,
      tone: "coral" as const,
      arrows: [
        ...loops(ids, grow(frame, 44, 58)),
        at(a, b, grow(frame, 50, 62)),
        at(b, c, grow(frame, 56, 68)),
        at(a, c, grow(frame, 62, 76), "gold"),
      ],
    },
  ];
  const taxonomyPanels = map(panels, ({ title, arrows, stamp, tone }, i) => {
    const taxonomyPanel = { uid: `ord-tax-${i}`, x: 30 + i * 290, stampOpacity: grow(frame, 70 + i * 10, 82 + i * 10) };
    return (
      <MiniGraph
        key={title ?? i}
        {...taxonomyPanel}
        ids={ids}
        arrows={arrows}
        {...TAXONOMY_SCENE_TAXONOMY_PANEL}
        title={title}
        stamp={stamp}
        stampTone={tone}
      />
    );
  });
  return (
    <svg viewBox={ORD_VIEW} style={FULL_SIZE}>
      {taxonomyPanels}
    </svg>
  );
}

const STRICT_SCENE = {
  strictMap: { uid: "ord-strict", x: 60, y: 30, width: 270, stampTone: "coral" },
  looseMap: { uid: "ord-loose", x: 550, y: 30, width: 270, stampTone: "teal" },
  addArrow: { d: "M-70 0 H62 M52 -9 L66 0 L52 9", stroke: TONE_HEX.teal, strokeWidth: "3.5", fill: "none", strokeLinecap: "round" },
  addText: { y: -16, textAnchor: "middle", fill: TONE_HEX.teal, fontSize: "19", fontWeight: "bold" },
  removeArrow: { d: "M70 0 H-62 M-52 -9 L-66 0 L-52 9", stroke: TONE_HEX.coral, strokeWidth: "3.5", fill: "none", strokeLinecap: "round" },
  removeText: { y: 30, textAnchor: "middle", fill: TONE_HEX.coral, fontSize: "19", fontWeight: "bold" },
} as const;

/** Babak 3: strict < and non-strict ≤ on the same stones; the loops of Id_A are added and taken away. */
export function StrictScene({ frame, t }: ActProps) {
  const ids = stoneIds(t);
  const [a, b, c] = ids;
  const strictArrows = [at(a, b, grow(frame, 4, 18)), at(b, c, grow(frame, 10, 24)), at(a, c, grow(frame, 16, 30), "gold")];
  const addP = grow(frame, 30, 44);
  const removeP = grow(frame, 66, 80);
  const strictMapStampOpacity = grow(frame, 82, 94);
  const looseMap = { arrows: [...strictArrows, ...loops(ids, grow(frame, 40, 62))], stampOpacity: grow(frame, 82, 94) } as const;
  const addGroupTransform = `translate(440, ${120 - 10 * (1 - addP)})`;
  const removeGroupTransform = `translate(440, ${200 + 10 * (1 - removeP)})`;
  return (
    <svg viewBox={ORD_VIEW} style={FULL_SIZE}>
      <MiniGraph
        {...STRICT_SCENE.strictMap}
        ids={ids}
        arrows={strictArrows}
        title={t.strictTitle}
        stamp={t.strictStamp}
        stampOpacity={strictMapStampOpacity}
      />
      <MiniGraph {...STRICT_SCENE.looseMap} ids={ids} {...looseMap} title={t.nonStrictTitle} stamp={t.nonStrictStamp} />
      <g opacity={addP} transform={addGroupTransform}>
        <path {...STRICT_SCENE.addArrow} />
        <text {...STRICT_SCENE.addText}>{t.addIdTag}</text>
      </g>
      <g opacity={removeP} transform={removeGroupTransform}>
        <path {...STRICT_SCENE.removeArrow} />
        <text {...STRICT_SCENE.removeText}>{t.removeIdTag}</text>
      </g>
    </svg>
  );
}
