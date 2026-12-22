"use client";

import React from "react";
import { clamp, floor, map, range, round, replace } from "lodash-es";
import { ruleValue } from "../labs/enumeration-math";
import { grow } from "./prop-scene-kit-parts";
import { Stamp } from "./function-graph-scene-kit";
import { MistDefinitions, RunnerSvg } from "./enumeration-scene-kit";
import { GallerySvg } from "./enumeration-scene-gallery";
import { ENUMERATION_VIEW, HUE, doorX, type DoorState } from "./enumeration-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface RenderHopArcInput {
  progress: number;
  turn: number;
  pathData: string;
}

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

const hop = (turn: number) => ruleValue("hop", turn);
/** Turn n is reached at frame START + n·STEP. */
const reached = (frame: number, turn: number) => grow(frame, START + turn * STEP - 3, START + turn * STEP);
const fill = (template: string | undefined, turn: number) => replace(template ?? "{{n}}", "{{n}}", String(turn));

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

const renderHopArc = ({ progress, turn, pathData }: RenderHopArcInput) => {
  const arcOpacity = 0.35 + 0.65 * progress;
  return progress > 0 ? <path key={turn} d={pathData} {...HOP_SCENE.arc} opacity={arcOpacity} /> : null;
};

/**
 * Babak 3: Tingang hops across the staircase, 0, 1, −1, 2, −2, …: f(n) = (−1)ⁿ⌈(n − 1)/2⌉. Each arc lands on
 * the next door, the wings fill up from the middle outward, and the table below lists f(1), f(2), … .
 */
export function HopScene({ frame, labels }: ActionProps) {
  const now = clamp(floor((frame - START) / STEP), 0, TURNS);
  const turnOf = (door: number) => (door > 0 ? 2 * door : -2 * door + 1);
  const stateOf = (door: number): DoorState => {
    const progress = reached(frame, turnOf(door));
    return progress > 0 ? { kind: "lit", badge: fill(labels.turnBadge, turnOf(door)), progress } : { kind: "dark" };
  };
  const centerX = (turn: number) => doorX(X, CELL, FROM, hop(turn));
  const createArc = (turn: number) => {
    const first = centerX(turn);
    const second = centerX(turn + 1);
    const progress = reached(frame, turn + 1);
    return {
      turn,
      pathData: `M${first} ${ARC_Y} Q${round((first + second) / 2, 2)} ${round(ARC_Y - 14 - Math.abs(second - first) * 0.11, 2)} ${second} ${ARC_Y}`,
      progress,
    };
  };
  const arcs = map(range(1, TURNS), createArc);
  const columns = range(1, 10);
  const hopArcs = map(arcs, renderHopArc);
  const runnerX = centerX(now) + 18;
  const hopRunner = now >= 1 ? <RunnerSvg x={runnerX} y={Y} /> : null;
  const renderColumn = (column: number) => {
    const numberTextX = 90 + (column - 1) * 52;
    const valueTextX = 90 + (column - 1) * 52;
    return (
      <Drawing.Group key={column} opacity={reached(frame, column)}>
        <Drawing.Text x={numberTextX} {...HOP_SCENE.numberText}>
          {column}
        </Drawing.Text>
        <Drawing.Text x={valueTextX} {...HOP_SCENE.valueText}>
          {hop(column)}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const countColumns = map(columns, renderColumn);
  const moreTextOpacity = reached(frame, 10);
  const hopStampProgress = grow(frame, 100, 106);
  return (
    <Drawing.Canvas viewBox={ENUMERATION_VIEW} style={FULL_SIZE}>
      <MistDefinitions />
      <GallerySvg {...HOP_SCENE.gallery} stateOf={stateOf} />
      <Drawing.Text {...HOP_SCENE.titleText}>{labels.rowHop}</Drawing.Text>
      {hopArcs}
      {hopRunner}
      <Drawing.Group {...HOP_SCENE.table}>
        <Drawing.Text {...HOP_SCENE.turnHead}>{labels.turnRow}</Drawing.Text>
        <Drawing.Text {...HOP_SCENE.valueHead}>{labels.valueRow}</Drawing.Text>
        {countColumns}
        <Drawing.Text {...HOP_SCENE.moreText} opacity={moreTextOpacity}>
          …
        </Drawing.Text>
      </Drawing.Group>
      <Stamp {...HOP_SCENE.hopStamp} text={labels.hopStamp} progress={hopStampProgress} />
    </Drawing.Canvas>
  );
}
