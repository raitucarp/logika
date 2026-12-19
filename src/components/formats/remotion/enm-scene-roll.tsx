"use client";

import React from "react";
import { floor, min } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { Stamp } from "./fng-scene-kit";
import { ENM_VIEW, GallerySvg, HUE, MistDefs, RunnerSvg, doorX, type DoorState } from "./enm-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CELL = 52;
const FROM = -2;
const TO = 12;
const X = 50;
const ROWS = [118, 258];
const START = 8;
const STEP = 7;

/** Turn k shows from frame START + k·STEP; `p` eases its badge in. */
const shown = (frame: number, n: number) => grow(frame, START + n * STEP, START + n * STEP + 5);

const fill = (template: string | undefined, n: number) => (template ?? "{{n}}").replace("{{n}}", String(n));

/**
 * Babak 1: two roll calls along the same gallery. Top, ℤ⁺ with f(n) = n: door n at turn n. Bottom, ℕ with
 * g(n) = n − 1: Tambi Ruhui's own door 0 first, so door x at turn x + 1. Every family gets a finite turn.
 */
export function RollScene({ frame, t }: ActProps) {
  const turn = min([TO + 1, floor((frame - START) / STEP)]) ?? 0;
  const posInt = (d: number): DoorState => (d >= 1 && shown(frame, d) > 0 ? { kind: "lit", badge: fill(t.turnBadge, d), p: shown(frame, d) } : { kind: "dark" });
  const nat = (d: number): DoorState => (d >= 0 && shown(frame, d + 1) > 0 ? { kind: "lit", badge: fill(t.turnBadge, d + 1), p: shown(frame, d + 1) } : { kind: "dark" });
  const runnerAt = (offset: number) => doorX(X, CELL, FROM, Math.max(FROM, Math.min(TO, turn - offset)));
  const positiveRunner = turn >= 1 ? <RunnerSvg x={runnerAt(0) + 18} y={ROWS[0]} /> : null;
  const naturalRunner = turn >= 1 ? <RunnerSvg x={runnerAt(1) + 18} y={ROWS[1]} /> : null;
  return (
    <svg viewBox={ENM_VIEW} style={FULL_SIZE}>
      <MistDefs />
      <GallerySvg x={X} y={ROWS[0]} cell={CELL} from={FROM} to={TO} stateOf={posInt} title={t.rowPosInt} />
      <GallerySvg x={X} y={ROWS[1]} cell={CELL} from={FROM} to={TO} stateOf={nat} title={t.rowNat} hasStair />
      {positiveRunner}
      {naturalRunner}
      <Stamp x={700} y={22} text={t.rollStamp} color={HUE.teal} p={grow(frame, 96, 104)} />
    </svg>
  );
}
