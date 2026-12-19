"use client";

import React from "react";
import { clamp, floor, map, range, round } from "lodash-es";
import { ruleValue } from "../labs/enm-math";
import { grow } from "./prop-scene-kit";
import { Stamp } from "./fng-scene-kit";
import { ENM_VIEW, GallerySvg, HUE, MistDefs, RunnerSvg, doorX, type DoorState } from "./enm-scene-kit";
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
  const hopArcs = map(arcs, ({ p, n, d }) => (p > 0 ? <path key={n} d={d} fill="none" stroke={HUE.teal} strokeWidth="2" strokeDasharray="5 4" opacity={0.35 + 0.65 * p} /> : null));
  const hopRunner = now >= 1 ? <RunnerSvg x={cx(now) + 18} y={Y} /> : null;
  const countColumns = map(cols, (n) => (
    <g key={n} opacity={reached(frame, n)}>
      <text x={90 + (n - 1) * 52} y={22} textAnchor="middle" fill={HUE.ink} fontSize="15">{n}</text>
      <text x={90 + (n - 1) * 52} y={52} textAnchor="middle" fill={HUE.gold} fontSize="16" fontWeight="bold">{hop(n)}</text>
    </g>
  ));
  return (
    <svg viewBox={ENM_VIEW} style={FULL_SIZE}>
      <MistDefs />
      <GallerySvg x={X} y={Y} cell={CELL} from={FROM} to={TO} stateOf={stateOf} hasStair />
      <text x={X} y={22} fill={HUE.gold} fontSize="16" fontWeight="bold">{t.rowHop}</text>
      {hopArcs}
      {hopRunner}
      <g transform="translate(150, 240)">
        <text x={0} y={22} fill={HUE.muted} fontSize="15" fontWeight="bold">{t.turnRow}</text>
        <text x={0} y={52} fill={HUE.gold} fontSize="15" fontWeight="bold">{t.valueRow}</text>
        {countColumns}
        <text x={90 + 9 * 52} y={52} fill={HUE.gold} fontSize="16" opacity={reached(frame, 10)}>…</text>
      </g>
      <Stamp x={760} y={300} text={t.hopStamp} color={HUE.teal} p={grow(frame, 100, 106)} />
    </svg>
  );
}
