"use client";

import React from "react";
import { clamp, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { decode, tri, zigzag } from "../labs/pai-math";
import { CabinetSvg, HUE, PAI_VIEW, ThreadSvg, exampleOf, type DrawerCell, type PaiSceneProps } from "./pai-scene-kit";

const GRID = { x: 110, y: 44, cell: 52 };
const START = 8;
const PER = 4.4;

/** Babak 1: Mei counts the drawers along the zig-zag, 0, 1, 2, …; row 0 turns out to hold the triangular numbers, and ⟨1, 2⟩ gets 7. */
export function CountScene({ frame, t }: PaiSceneProps) {
  const { size, target } = exampleOf(t);
  const last = tri(size) - 1;
  const k = clamp(Math.floor((frame - START) / PER), -1, last);
  const done = frame > START + (last + 2) * PER;
  const goal = zigzag(target);
  const here = k >= 0 ? decode(k) : null;

  const cellOf = (p: { n: number; m: number }): DrawerCell => {
    const code = zigzag(p);
    const label = code <= k ? String(code) : null;
    const tone = match({ code, done })
      .when(() => done && p.n === target.n && p.m === target.m, () => "teal" as const)
      .when(() => done && p.n === 0, () => "gold" as const)
      .when(() => code === k, () => "teal" as const)
      .when(() => code < k, () => "lit" as const)
      .otherwise(() => "idle" as const);
    return { label, tone };
  };

  return (
    <svg viewBox={PAI_VIEW} style={{ width: "100%", height: "100%" }}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      {k >= 0 && <ThreadSvg {...GRID} path={map(range(k + 1), decode)} p={1} />}
      <text x={470} y={70} fill={HUE.gold} fontSize="21" fontWeight="bold">{t.countTitle}</text>
      {here && (
        <text x={470} y={112} fill={HUE.ink} fontSize="19">
          {fill(t.countLine ?? "{{k}}: ⟨{{n}}, {{m}}⟩", { k, n: here.n, m: here.m })}
        </text>
      )}
      <text x={470} y={170} fill={HUE.gold} fontSize="19" fontWeight="bold" opacity={grow(frame, 84, 92)}>{t.triangleLine}</text>
      <text x={470} y={222} fill={HUE.teal} fontSize="24" fontWeight="bold" opacity={grow(frame, 92, 100)}>
        {fill(t.foundStamp ?? "⟨{{n}}, {{m}}⟩ ↦ {{code}}", { n: target.n, m: target.m, code: goal })}
      </text>
    </svg>
  );
}
