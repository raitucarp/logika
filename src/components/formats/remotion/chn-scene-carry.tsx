"use client";

import React from "react";
import { filter, find, includes, map, take } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { CHN_VIEW, HUE, MiniChain, Stamp, list, pairsOf } from "./chn-scene-kit";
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
  return { a, b, c, f, g, zOf };
}

/** Babak 3: two injections compose to an injection (no two walks meet); two surjections to a surjection (no pot stays empty). */
export function CarryScene({ frame, t }: ActProps) {
  const inj = chainOf(t, "2", ["m,t", "p,q,r", "u,v,w", "p,q", "u,v,w"]);
  const sur = chainOf(t, "", ["a,b,c,d", "p,q,r", "u,v", "p,p,q,r", "u,v,v"]);
  const injShown = take(inj.a, Math.max(0, Math.floor((frame - 18) / 18) + 1));
  const surShown = take(sur.c, Math.max(0, Math.floor((frame - 40) / 18) + 1));
  const surLitA = filter(sur.a, (x) => includes(surShown, sur.zOf(x)));

  const litImages = map(injShown, inj.zOf);
  return (
    <svg viewBox={CHN_VIEW} style={FULL_SIZE}>
      <text x={190} y={26} textAnchor="middle" fill={HUE.ink} fontSize="17" fontWeight="bold">{t.injTitle}</text>
      <MiniChain uid="chn-inj" x={70} y={Y} span={SPAN} gap={GAP} a={inj.a} b={inj.b} c={inj.c} f={inj.f} g={inj.g}
        titles={[t.aTitle2, t.bTitle2, t.cTitle2]} pF={grow(frame, 2, 14)} pG={grow(frame, 8, 20)}
        litA={injShown} litC={litImages} />
      <Stamp x={190} y={286} text={t.injStamp} color={HUE.f} p={grow(frame, 60, 70)} />

      <text x={640} y={26} textAnchor="middle" fill={HUE.ink} fontSize="17" fontWeight="bold">{t.surTitle}</text>
      <MiniChain uid="chn-sur" x={520} y={Y} span={SPAN} gap={GAP} a={sur.a} b={sur.b} c={sur.c} f={sur.f} g={sur.g}
        titles={[t.aTitle, t.bTitle, t.cTitle]} pF={grow(frame, 24, 36)} pG={grow(frame, 30, 42)}
        litA={surLitA} litC={surShown} />
      <Stamp x={640} y={286} text={t.surStamp} color={HUE.gold} p={grow(frame, 82, 92)} />
      <text x={440} y={324} textAnchor="middle" fill={HUE.muted} fontSize="15" opacity={grow(frame, 94, 104)}>{t.carryNote}</text>
    </svg>
  );
}
