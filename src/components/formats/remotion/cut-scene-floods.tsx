"use client";

import React from "react";
import { filter, last, map, round } from "lodash-es";
import { frac, fracText } from "@/components/formats/labs/cut-frac";
import { grow } from "./prop-scene-kit";
import { CUT_VIEW, FloodRibbon, HUE, PostSvg, postY, type PostSpec } from "./cut-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const LEFT: Omit<PostSpec, "level"> = { x: 170, yLo: 290, yHi: 60, lo: 0, hi: 2, d: 4, every: 2 };
const RIGHT: Omit<PostSpec, "level"> = { x: 560, yLo: 290, yHi: 60, lo: 0.9, hi: 1.5, d: 10, every: 1 };
/** Om Ilyas's three floods (3/4, 4/3, √2; names from the words), and the endless run creeping up to √2 (p² − 2q² = −1). */
const FLOODS = [{ v: 3 / 4, key: "flood1", ly: 204 }, { v: 4 / 3, key: "flood2", ly: 150 }, { v: Math.SQRT2, key: "flood3", ly: 104 }];
const STEPS = [frac(1), frac(7, 5), frac(41, 29), frac(239, 169), frac(1393, 985)];
const STEP_LY = [250, 150, 116, 82, 48];
const num = (f: { readonly p: number; readonly q: number }) => f.p / f.q;

/**
 * Babak 2: Om Ilyas wants one number for every flood. Three ribbons on the post; their union is simply the highest.
 * Then the endless run 1, 7/5, 41/29, … creeps up and never reaches √2, yet its union is the cut √2: the least
 * level above them all.
 */
export function FloodsScene({ frame, t }: ActProps) {
  const shown = filter(FLOODS, (_, i) => frame >= 4 + i * 9);
  const lambda = grow(frame, 32, 42);
  const leftLevel = lambda > 0 ? Math.SQRT2 * lambda : null;
  const steps = filter(STEPS, (_, i) => frame >= 52 + i * 8);
  const top = last(steps);
  const limit = grow(frame, 92, 100);
  const ry = postY({ ...RIGHT, level: null }, Math.SQRT2);
  const leftFloods = map(shown, ({ v, ly, key }, i) => (
    <FloodRibbon key={i} x={LEFT.x} y={postY({ ...LEFT, level: null }, v)} ly={ly} text={t[key] ?? ""} tone={HUE.gold} />
  ));
  const fillLevel = top ? num(top) : null;
  const stepFloods = map(steps, (f, i) => (
    <FloodRibbon key={i} x={RIGHT.x} y={postY({ ...RIGHT, level: null }, num(f))} ly={STEP_LY[i]} text={fracText(f)} tone={HUE.gold} />
  ));
  return (
    <svg viewBox={CUT_VIEW} style={FULL_SIZE}>
      <PostSvg {...LEFT} level={leftLevel} />
      {leftFloods}
      <text x={LEFT.x} y={322} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.wet} opacity={round(lambda, 2)}>{t.unionLine}</text>
      <g opacity={round(grow(frame, 48, 54), 2)}>
        <PostSvg {...RIGHT} level={fillLevel} />
        {stepFloods}
        <g opacity={round(limit, 2)}>
          <line x1={RIGHT.x - 70} y1={ry} x2={RIGHT.x + 250} y2={ry} stroke={HUE.coral} strokeWidth={2} strokeDasharray="7 5" />
          <text x={RIGHT.x + 250} y={ry - 10} textAnchor="end" fontSize={15} fontWeight="bold" fill={HUE.coral}>{t.limitLine}</text>
          <text x={RIGHT.x + 110} y={322} textAnchor="middle" fontSize={15} fontWeight="bold" fill={HUE.wet}>{t.endlessLine}</text>
        </g>
      </g>
    </svg>
  );
}
