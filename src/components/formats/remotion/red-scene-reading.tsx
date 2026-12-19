"use client";

import React from "react";
import { filter, map, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { patternOf } from "../labs/red-math";
import { BitSvg, CannonSvg, HUE, RED_VIEW, exampleOf, plainSet, pulse } from "./red-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const COUNT = 12;
const X0 = 270;
const STEP = 46;
const FIRE_AT = 8;
const GAP = 2.5;

/** Babak 2: Kak Ros writes down a pattern s; the cannons that fired are read back into Z = {n : s(n) = 1}, and f(Z) = s. */
export function ReadingScene({ frame, t }: ActProps) {
  const { readPeriod } = exampleOf(t);
  const bits = patternOf({ kind: "periodic", period: readPeriod }, COUNT);
  const members = filter(range(1, COUNT + 1), (n) => bits[n - 1] === 1);
  const circled = grow(frame, 48, 60);
  const set = plainSet(members, true);

  const cannons = map(range(1, COUNT + 1), (n) => {
    const cannonFire = bits[n - 1] === 1 ? pulse(frame - FIRE_AT - (n - 1) * GAP) : 0;
    return (
      <CannonSvg key={n} x={X0 + (n - 1) * STEP + 14} y={94} n={n} fire={cannonFire} />
    );
  });
  const readBits = map(bits, (b, c) => {
    const setRing = b === 1 ? <circle cx={X0 + c * STEP + 18} cy={153} r={22} fill="none" stroke={HUE.teal} strokeWidth="2.5" opacity={circled} /> : null;
    return (
      <g key={c}>
        <BitSvg x={X0 + c * STEP} y={140} bit={b} opacity={grow(frame, FIRE_AT + c * GAP, FIRE_AT + c * GAP + 4)} />
        {setRing}
      </g>
    );
  });
  return (
    <svg viewBox={RED_VIEW} style={FULL_SIZE}>
      <text x={40} y={30} fill={HUE.gold} fontSize="19" fontWeight="bold">{t.readTitle}</text>
      {cannons}
      <text x={40} y={159} fill={HUE.ink} fontSize="17" fontWeight="bold">{t.sheetLabel}</text>
      {readBits}
      <text x={X0 + COUNT * STEP + 4} y={159} fill={HUE.muted} fontSize="18">…</text>
      <text x={440} y={218} textAnchor="middle" fill={HUE.teal} fontSize="21" fontWeight="bold" opacity={grow(frame, 60, 70)}>
        {fill(t.readLine ?? "", { set })}
      </text>
      <text x={440} y={256} textAnchor="middle" fill={HUE.gold} fontSize="18" fontWeight="bold" opacity={grow(frame, 74, 82)}>{t.matchLine}</text>
      <text x={440} y={292} textAnchor="middle" fill={HUE.ink} fontSize="17" opacity={grow(frame, 88, 96)}>{t.ontoLine}</text>
    </svg>
  );
}
