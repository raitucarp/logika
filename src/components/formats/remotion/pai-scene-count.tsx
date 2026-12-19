"use client";

import React from "react";
import { clamp, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { decode, tri, zigzag } from "../labs/pai-math";
import { ThreadSvg } from "./pai-scene-kit";
import { CabinetSvg } from "./pai-scene-cabinet";
import { HUE, PAI_VIEW, exampleOf, type DrawerCell } from "./pai-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 110, y: 44, cell: 52 };
const START = 8;
const PER = 4.4;

const COUNT_SCENE = {
  thread: { p: 1 },
  countText: { x: 470, y: 112, fill: HUE.ink, fontSize: "19" },
  titleText: { x: 470, y: 70, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  triangleText: { x: 470, y: 170, fill: HUE.gold, fontSize: "19", fontWeight: "bold" },
  foundText: { x: 470, y: 222, fill: HUE.teal, fontSize: "24", fontWeight: "bold" },
} as const;

/** Babak 1: Mei counts the drawers along the zig-zag, 0, 1, 2, …; row 0 turns out to hold the triangular numbers, and ⟨1, 2⟩ gets 7. */
export function CountScene({ frame, t }: ActProps) {
  const { size, target } = exampleOf(t);
  const last = tri(size) - 1;
  const k = clamp(Math.floor((frame - START) / PER), -1, last);
  const isDone = frame > START + (last + 2) * PER;
  const goal = zigzag(target);
  const here = k >= 0 ? decode(k) : null;

  const cellOf = (p: { readonly n: number; readonly m: number }): DrawerCell => {
    const code = zigzag(p);
    const label = code <= k ? String(code) : null;
    const tone = match({ code, isDone })
      .when(
        () => isDone && p.n === target.n && p.m === target.m,
        () => "teal" as const,
      )
      .when(
        () => isDone && p.n === 0,
        () => "gold" as const,
      )
      .when(
        () => code === k,
        () => "teal" as const,
      )
      .when(
        () => code < k,
        () => "lit" as const,
      )
      .otherwise(() => "idle" as const);
    return { label, tone };
  };

  const countedPath = map(range(k + 1), decode);
  const countThread = k >= 0 ? <ThreadSvg {...GRID} path={countedPath} {...COUNT_SCENE.thread} /> : null;
  const countLine = here ? (
    <text {...COUNT_SCENE.countText}>{fill(t.countLine ?? "{{k}}: ⟨{{n}}, {{m}}⟩", { k, n: here.n, m: here.m })}</text>
  ) : null;
  const triangleTextOpacity = grow(frame, 84, 92);
  const foundTextOpacity = grow(frame, 92, 100);
  return (
    <svg viewBox={PAI_VIEW} style={FULL_SIZE}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      {countThread}
      <text {...COUNT_SCENE.titleText}>{t.countTitle}</text>
      {countLine}
      <text {...COUNT_SCENE.triangleText} opacity={triangleTextOpacity}>
        {t.triangleLine}
      </text>
      <text {...COUNT_SCENE.foundText} opacity={foundTextOpacity}>
        {fill(t.foundStamp ?? "⟨{{n}}, {{m}}⟩ ↦ {{code}}", { n: target.n, m: target.m, code: goal })}
      </text>
    </svg>
  );
}
