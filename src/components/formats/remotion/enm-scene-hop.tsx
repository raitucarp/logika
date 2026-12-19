"use client";

import React from "react";
import { clamp, floor, map, range, round } from "lodash-es";
import { ruleValue } from "../labs/enm-math";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./fng-scene-kit";
import { MistDefs, RunnerSvg } from "./enm-scene-kit";
import { GallerySvg } from "./enm-scene-gallery";
import { ENM_VIEW, HUE, doorX, type DoorState } from "./enm-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CELL = 56;
const FROM = -6;
const TO = 6;
const X = 76;
const Y = 170;
/** Arcs fly above the turn badges. */
const ARC_Y = 84;
const START = 6;
const STEP = 7;
const TURNS = 13;

const hop = (n: number) => ruleValue("hop", n);
/** Turn n is reached at frame START + n·STEP. */
const reached = (frame: number, n: number) => grow(frame, START + n * STEP - 3, START + n * STEP);
const fill = (template: string | undefined, n: number) => (template ?? "{{n}}").replace("{{n}}", String(n));

const HOP_SCENE = {
  arc: { fill: "none", stroke: HUE.teal, strokeWidth: "2", strokeDasharray: "5 4" },
  numberText: { y: 22, textAnchor: "middle", fill: HUE.ink, fontSize: "15" },
  valueText: { y: 52, textAnchor: "middle", fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  gallery: { x: X, y: Y, cell: CELL, from: FROM, to: TO, hasStair: true },
  titleText: { x: X, y: 22, fill: HUE.gold, fontSize: "16", fontWeight: "bold" },
  table: { transform: "translate(150, 240)" },
  turnHead: { x: 0, y: 22, fill: HUE.muted, fontSize: "15", fontWeight: "bold" },
  valueHead: { x: 0, y: 52, fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  moreText: { x: 90 + 9 * 52, y: 52, fill: HUE.gold, fontSize: "16" },
  hopStamp: { x: 760, y: 300, color: HUE.teal },
} as const;

/**
 * Babak 3: Tingang hops across the staircase, 0, 1, −1, 2, −2, …: f(n) = (−1)ⁿ⌈(n − 1)/2⌉. Each arc lands on
 * the next door, the wings fill up from the middle outward, and the table below lists f(1), f(2), … .
 */
export function HopScene({ frame, t }: ActProps) {
  const now = clamp(floor((frame - START) / STEP), 0, TURNS);
  const turnOf = (d: number) => (d > 0 ? 2 * d : -2 * d + 1);
  const stateOf = (d: number): DoorState => {
    const p = reached(frame, turnOf(d));
    return p > 0 ? { kind: "lit", badge: fill(t.turnBadge, turnOf(d)), p } : { kind: "dark" };
  };
  const cx = (n: number) => doorX(X, CELL, FROM, hop(n));
  const arcs = map(range(1, TURNS), (n) => {
    const a = cx(n);
    const b = cx(n + 1);
    const p = reached(frame, n + 1);
    return { n, d: `M${a} ${ARC_Y} Q${round((a + b) / 2, 2)} ${round(ARC_Y - 14 - Math.abs(b - a) * 0.11, 2)} ${b} ${ARC_Y}`, p };
  });
  const cols = range(1, 10);
  const hopArcs = map(arcs, ({ p, n, d }) => {
    const arcOpacity = 0.35 + 0.65 * p;
    return p > 0 ? <path key={n} d={d} {...HOP_SCENE.arc} opacity={arcOpacity} /> : null;
  });
  const runnerX = cx(now) + 18;
  const hopRunner = now >= 1 ? <RunnerSvg x={runnerX} y={Y} /> : null;
  const countColumns = map(cols, (n) => {
    const numberTextX = 90 + (n - 1) * 52;
    const valueTextX = 90 + (n - 1) * 52;
    return (
      <g key={n} opacity={reached(frame, n)}>
        <text x={numberTextX} {...HOP_SCENE.numberText}>
          {n}
        </text>
        <text x={valueTextX} {...HOP_SCENE.valueText}>
          {hop(n)}
        </text>
      </g>
    );
  });
  const moreTextOpacity = reached(frame, 10);
  const hopStampP = grow(frame, 100, 106);
  return (
    <svg viewBox={ENM_VIEW} style={FULL_SIZE}>
      <MistDefs />
      <GallerySvg {...HOP_SCENE.gallery} stateOf={stateOf} />
      <text {...HOP_SCENE.titleText}>{t.rowHop}</text>
      {hopArcs}
      {hopRunner}
      <g {...HOP_SCENE.table}>
        <text {...HOP_SCENE.turnHead}>{t.turnRow}</text>
        <text {...HOP_SCENE.valueHead}>{t.valueRow}</text>
        {countColumns}
        <text {...HOP_SCENE.moreText} opacity={moreTextOpacity}>
          …
        </text>
      </g>
      <Stamp {...HOP_SCENE.hopStamp} text={t.hopStamp} p={hopStampP} />
    </svg>
  );
}
