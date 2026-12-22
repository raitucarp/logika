"use client";

import React from "react";
import { floor, min, replace } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./function-graph-scene-kit";
import { MistDefinitions, RunnerSvg } from "./enumeration-scene-kit";
import { GallerySvg } from "./enumeration-scene-gallery";
import { ENUMERATION_VIEW, HUE, doorX, type DoorState } from "./enumeration-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const CELL = 52;
const FROM = -2;
const TO = 12;
const X = 50;
const ROWS = [118, 258];
const START = 8;
const STEP = 7;

/** Turn k shows from frame START + k·STEP; `p` eases its badge in. */
const shown = (frame: number, turn: number) => grow(frame, START + turn * STEP, START + turn * STEP + 5);

const fill = (template: string | undefined, turn: number) => replace(template ?? "{{n}}", "{{n}}", String(turn));

const ROLL_SCENE = {
  naturalGallery: { x: X, y: ROWS[1], cell: CELL, from: FROM, to: TO, hasStair: true },
  rollStamp: { x: 700, y: 22, color: HUE.teal },
} as const;

/**
 * Babak 1: two roll calls along the same gallery. Top, ℤ⁺ with f(n) = n: door n at turn n. Bottom, ℕ with
 * g(n) = n − 1: Tambi Ruhui's own door 0 first, so door x at turn x + 1. Every family gets a finite turn.
 */
export function RollScene({ frame, labels }: ActionProps) {
  const turn = min([TO + 1, floor((frame - START) / STEP)]) ?? 0;
  const positionInteger = (door: number): DoorState =>
    door >= 1 && shown(frame, door) > 0
      ? { kind: "lit", badge: fill(labels.turnBadge, door), progress: shown(frame, door) }
      : { kind: "dark" };
  const nat = (door: number): DoorState =>
    door >= 0 && shown(frame, door + 1) > 0
      ? { kind: "lit", badge: fill(labels.turnBadge, door + 1), progress: shown(frame, door + 1) }
      : { kind: "dark" };
  const runnerAt = (offset: number) => doorX(X, CELL, FROM, Math.max(FROM, Math.min(TO, turn - offset)));
  const positiveStandX = runnerAt(0) + 18;
  const positiveRunner = turn >= 1 ? <RunnerSvg x={positiveStandX} y={ROWS[0]} /> : null;
  const naturalStandX = runnerAt(1) + 18;
  const naturalRunner = turn >= 1 ? <RunnerSvg x={naturalStandX} y={ROWS[1]} /> : null;
  const rollStampProgress = grow(frame, 96, 104);
  return (
    <Drawing.Canvas viewBox={ENUMERATION_VIEW} style={FULL_SIZE}>
      <MistDefinitions />
      <GallerySvg
        x={X}
        y={ROWS[0]}
        cell={CELL}
        from={FROM}
        to={TO}
        stateOf={positionInteger}
        title={labels.rowPosInt}
      />
      <GallerySvg {...ROLL_SCENE.naturalGallery} stateOf={nat} title={labels.rowNat} />
      {positiveRunner}
      {naturalRunner}
      <Stamp {...ROLL_SCENE.rollStamp} text={labels.rollStamp} progress={rollStampProgress} />
    </Drawing.Canvas>
  );
}
