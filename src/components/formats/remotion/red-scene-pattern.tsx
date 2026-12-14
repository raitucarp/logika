"use client";

import React from "react";
import { map, max, range } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { patternOf } from "../labs/red-math";
import { BitSvg, CannonSvg, HUE, RED_VIEW, pulse, type RedSceneProps } from "./red-scene-kit";

const COUNT = 12;
const X0 = 270;
const STEP = 46;
/** The three sets of the source's examples, and the frame each row's volley starts. */
const ROWS = [
  { key: "rowEvens", rule: { kind: "evens" as const }, start: 12, gap: 3 },
  { key: "rowEmpty", rule: { kind: "empty" as const }, start: 54, gap: 1.5 },
  { key: "rowAll", rule: { kind: "all" as const }, start: 74, gap: 1.2 },
];

/** Babak 1: a set is played on the cannons, n fires iff n ∈ Z; the evens give 0101…, ∅ gives 000…, ℤ⁺ gives 111…. */
export function PatternScene({ frame, t }: RedSceneProps) {
  const rows = map(ROWS, (r) => ({ ...r, bits: patternOf(r.rule, COUNT) }));
  const fireOf = (n: number) =>
    max(map(rows, (r) => (r.bits[n - 1] === 1 ? pulse(frame - r.start - (n - 1) * r.gap) : 0))) ?? 0;

  return (
    <svg viewBox={RED_VIEW} style={{ width: "100%", height: "100%" }}>
      <text x={40} y={30} fill={HUE.gold} fontSize="19" fontWeight="bold">{t.patternTitle}</text>
      <text x={40} y={98} fill={HUE.muted} fontSize="15">{t.cannonsCaption}</text>
      {map(range(1, COUNT + 1), (n) => (
        <CannonSvg key={n} x={X0 + (n - 1) * STEP + 14} y={94} n={n} fire={fireOf(n)} />
      ))}
      {map(rows, (r, i) => {
        const y = 140 + i * 46;
        const shown = grow(frame, r.start - 4, r.start + 2);
        return (
          <g key={r.key} opacity={shown}>
            <text x={40} y={y + 19} fill={HUE.ink} fontSize="17" fontWeight="bold">{t[r.key]}</text>
            {map(r.bits, (b, c) => (
              <BitSvg key={c} x={X0 + c * STEP} y={y} bit={b} opacity={grow(frame, r.start + c * r.gap, r.start + c * r.gap + 4)} />
            ))}
            <text x={X0 + COUNT * STEP + 4} y={y + 19} fill={HUE.muted} fontSize="18">…</text>
          </g>
        );
      })}
      <text x={440} y={308} textAnchor="middle" fill={HUE.teal} fontSize="18" fontWeight="bold" opacity={grow(frame, 94, 102)}>{t.functionLine}</text>
    </svg>
  );
}
