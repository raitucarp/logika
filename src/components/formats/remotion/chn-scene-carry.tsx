"use client";

import React from "react";
import { filter, find, includes, map, take } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./chn-scene-kit";
import { CHN_VIEW, HUE, MiniChain, list, pairsOf } from "./chn-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const SPAN = 120;
const GAP = 46;
const Y = 96;

/** The chain spelled in the stage labels under a prefix: `a2`, `b2`, `c2`, `f2Values`, `g2Values`. */
function chainOf(t: StageLabels, k: string, fallback: [string, string, string, string, string]) {
  const a = list(t[`a${k}`], fallback[0]);
  const b = list(t[`b${k}`], fallback[1]);
  const c = list(t[`c${k}`], fallback[2]);
  const f = pairsOf(a, list(t[`f${k}Values`], fallback[3]));
  const g = pairsOf(b, list(t[`g${k}Values`], fallback[4]));
  const zOf = (x: string) => find(g, { x: find(f, { x })?.y ?? "" })?.y ?? "";
  return { maps: { a, b, c, f, g }, zOf };
}

const CARRY_SCENE = {
  injText: { x: 190, y: 26, textAnchor: "middle", fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  injChain: { uid: "chn-inj", x: 70, y: Y, span: SPAN, gap: GAP },
  injVerdict: { x: 190, y: 286, color: HUE.f },
  surText: { x: 640, y: 26, textAnchor: "middle", fill: HUE.ink, fontSize: "17", fontWeight: "bold" },
  surChain: { uid: "chn-sur", x: 520, y: Y, span: SPAN, gap: GAP },
  surVerdict: { x: 640, y: 286, color: HUE.gold },
  noteText: { x: 440, y: 324, textAnchor: "middle", fill: HUE.muted, fontSize: "15" },
} as const;

/** Two injections in a row: no two walks meet, neither on the way nor at the end. */
function InjectionsPanel({ frame, t }: ActProps) {
  const { maps, zOf } = chainOf(t, "2", ["m,t", "p,q,r", "u,v,w", "p,q", "u,v,w"]);
  const litA = take(maps.a, Math.max(0, Math.floor((frame - 18) / 18) + 1));
  const litC = map(litA, zOf);
  const titles = [t.aTitle2, t.bTitle2, t.cTitle2] as const;
  const growth = { pF: grow(frame, 2, 14), pG: grow(frame, 8, 20) };
  const verdictP = grow(frame, 60, 70);
  return (
    <>
      <text {...CARRY_SCENE.injText}>{t.injTitle}</text>
      <MiniChain {...CARRY_SCENE.injChain} {...maps} {...growth} titles={titles} litA={litA} litC={litC} />
      <Stamp {...CARRY_SCENE.injVerdict} text={t.injStamp} p={verdictP} />
    </>
  );
}

/** Two surjections in a row: every pot at the end is reached by some walk. */
function SurjectionsPanel({ frame, t }: ActProps) {
  const { maps, zOf } = chainOf(t, "", ["a,b,c,d", "p,q,r", "u,v", "p,p,q,r", "u,v,v"]);
  const litC = take(maps.c, Math.max(0, Math.floor((frame - 40) / 18) + 1));
  const litA = filter(maps.a, (x) => includes(litC, zOf(x)));
  const titles = [t.aTitle, t.bTitle, t.cTitle] as const;
  const growth = { pF: grow(frame, 24, 36), pG: grow(frame, 30, 42) };
  const verdictP = grow(frame, 82, 92);
  return (
    <>
      <text {...CARRY_SCENE.surText}>{t.surTitle}</text>
      <MiniChain {...CARRY_SCENE.surChain} {...maps} {...growth} titles={titles} litA={litA} litC={litC} />
      <Stamp {...CARRY_SCENE.surVerdict} text={t.surStamp} p={verdictP} />
    </>
  );
}

/** Babak 3: two injections compose to an injection (no two walks meet); two surjections to a surjection (no pot stays empty). */
export function CarryScene({ frame, t }: ActProps) {
  const noteTextOpacity = grow(frame, 94, 104);
  return (
    <svg viewBox={CHN_VIEW} style={FULL_SIZE}>
      <InjectionsPanel frame={frame} t={t} />
      <SurjectionsPanel frame={frame} t={t} />
      <text {...CARRY_SCENE.noteText} opacity={noteTextOpacity}>
        {t.carryNote}
      </text>
    </svg>
  );
}
