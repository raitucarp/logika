"use client";

import React from "react";
import { clamp, constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { decode, triangle, zigzag } from "../labs/pairing-math";
import { ThreadSvg } from "./pairing-scene-kit";
import { CabinetSvg } from "./pairing-scene-cabinet";
import { HUE, PAIRING_VIEW, exampleOf, type DrawerCell } from "./pairing-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

const GRID = { x: 110, y: 44, cell: 52 };
const START = 8;
const PER = 4.4;

const COUNT_SCENE = {
  thread: { progress: 1 },
  countText: { x: 470, y: 112, fill: HUE.ink, fontSize: "19" },
  titleText: { x: 470, y: 70, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  triangleText: { x: 470, y: 170, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  foundText: { x: 470, y: 222, fill: HUE.teal, fontSize: "24", fontWeight: "bold" },
} as const;

const whenDoneAndFirstAndSecond = () => "teal" as const;
const whenDoneAndFirstOfZero = () => "gold" as const;
const whenCodeBelowCurrentCode = () => "lit" as const;
const otherwiseTone = () => "idle" as const;

interface Drawer {
  readonly first: number;
  readonly second: number;
}

/** Babak 1: Mei counts the drawers along the zig-zag, 0, 1, 2, …; row 0 turns out to hold the triangular numbers, and ⟨1, 2⟩ gets 7. */
export function CountScene({ frame, labels }: ActionProps) {
  const { size, target } = exampleOf(labels);
  const last = triangle(size) - 1;
  const currentCode = clamp(Math.floor((frame - START) / PER), -1, last);
  const isDone = frame > START + (last + 2) * PER;
  const goal = zigzag(target);
  const here = currentCode >= 0 ? decode(currentCode) : null;

  const cellOf = (drawer: Drawer): DrawerCell => {
    const code = zigzag(drawer);
    const label = code <= currentCode ? String(code) : null;
    const tone = match({ code, isDone })
      .when(
        constant(isDone && drawer.first === target.first && drawer.second === target.second),
        whenDoneAndFirstAndSecond
      )
      .when(constant(isDone && drawer.first === 0), whenDoneAndFirstOfZero)
      .when(constant(code === currentCode), whenDoneAndFirstAndSecond)
      .when(constant(code < currentCode), whenCodeBelowCurrentCode)
      .otherwise(otherwiseTone);
    return { label, tone };
  };

  const countedPath = map(range(currentCode + 1), decode);
  const countThread = currentCode >= 0 ? <ThreadSvg {...GRID} path={countedPath} {...COUNT_SCENE.thread} /> : null;
  const countLine = here ? (
    <Drawing.Text {...COUNT_SCENE.countText}>
      {fill(labels.countLine ?? "{{k}}: ⟨{{n}}, {{m}}⟩", { k: currentCode, n: here.first, m: here.second })}
    </Drawing.Text>
  ) : null;
  const triangleTextOpacity = grow(frame, 84, 92);
  const foundTextOpacity = grow(frame, 92, 100);
  return (
    <Drawing.Canvas viewBox={PAIRING_VIEW} style={FULL_SIZE}>
      <CabinetSvg
        {...GRID}
        size={size}
        cellOf={cellOf}
        rowsCaption={labels.rowsCaption}
        columnsCaption={labels.colsCaption}
      />
      {countThread}
      <Drawing.Text {...COUNT_SCENE.titleText}>{labels.countTitle}</Drawing.Text>
      {countLine}
      <Drawing.Text {...COUNT_SCENE.triangleText} opacity={triangleTextOpacity}>
        {labels.triangleLine}
      </Drawing.Text>
      <Drawing.Text {...COUNT_SCENE.foundText} opacity={foundTextOpacity}>
        {fill(labels.foundStamp ?? "⟨{{n}}, {{m}}⟩ ↦ {{code}}", { n: target.first, m: target.second, code: goal })}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
