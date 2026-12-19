"use client";

import React from "react";
import { map, split } from "lodash-es";
import { MiniGraph, TONE_HEX, grow, type SceneArrow, type SceneTone } from "./prop-scene-kit";
import { OPS_VIEW, memberIds } from "./ops-scene-unary";
import { FULL_SIZE, type ActProps } from "./stage-kit";

/** Babak 3: P = a → t → k → b grows P², P³ until P⁴ adds nothing; P⁺ is the union, P* adds the loops. */
export function ClosureScene({ frame, t }: ActProps) {
  const ids = memberIds(t);
  const [a, b, c, d] = ids;
  const at = (x: string, y: string, p: number, tone?: SceneTone, isDashed?: boolean): SceneArrow => ({ x, y, p, tone, isDashed });
  const arrows: SceneArrow[] = [
    at(a, b, grow(frame, 2, 14)),
    at(b, c, grow(frame, 6, 18)),
    at(c, d, grow(frame, 10, 22)),
    at(a, c, grow(frame, 26, 38), "gold"),
    at(b, d, grow(frame, 30, 42), "gold"),
    at(a, d, grow(frame, 48, 60), "coral"),
    ...map(ids, (x, i) => at(x, x, grow(frame, 84 + i * 3, 94 + i * 3), "teal", true)),
  ];
  const lines = split(t.closureLines ?? "", ";");
  const tones: SceneTone[] = ["base", "gold", "coral", "base", "teal", "teal"];
  const starts = [8, 30, 52, 66, 74, 90];
  const shown = (i: number) => grow(frame, starts[i] ?? 90, (starts[i] ?? 90) + 10);
  const closureLines = map(lines, (line, i) => (
    <g key={line} opacity={shown(i)} transform={`translate(${440 + 10 * (1 - shown(i))}, ${58 + i * 44})`}>
      <rect x={-14} y={-26} width={410} height={36} rx={12} fill="rgba(15,23,42,0.6)" stroke={TONE_HEX[tones[i] ?? "base"]} strokeOpacity={0.5} />
      <text fill={TONE_HEX[tones[i] ?? "base"]} fontSize="18" fontWeight="bold">{line}</text>
    </g>
  ));
  return (
    <svg viewBox={OPS_VIEW} style={FULL_SIZE}>
      <MiniGraph
        uid="ops-closure"
        ids={ids}
        arrows={arrows}
        x={80}
        y={30}
        width={270}
        title={t.closureTitle}
        stamp={t.closureStamp}
        stampTone="teal"
        stampOpacity={grow(frame, 70, 80)}
      />
      {closureLines}
    </svg>
  );
}
