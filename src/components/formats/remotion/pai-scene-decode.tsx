"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { decodeSteps, ladder, zigzag } from "../labs/pai-math";
import { CabinetSvg, HUE, PAI_VIEW, exampleOf, type DrawerCell, type PaiSceneProps } from "./pai-scene-kit";

const GRID = { x: 110, y: 44, cell: 52 };
const RUNG = 46;

/** Babak 3: Bu Darmi names a code; the largest triangular number not above it gives the aisle, then n and m; and n + m fails where g holds. */
export function DecodeScene({ frame, t }: PaiSceneProps) {
  const { size, target, ask } = exampleOf(t);
  const { s, t: head, n, m } = decodeSteps(ask);
  const slots = { code: ask, t: head, s, n, m };
  const pick = grow(frame, 30, 36);
  const aisle = grow(frame, 40, 46);
  const found = grow(frame, 66, 72);
  const clash = { a: `⟨${target.n}, ${target.m}⟩`, b: `⟨${target.m}, ${target.n}⟩`, code: target.n + target.m };

  const cellOf = (p: { n: number; m: number }): DrawerCell =>
    match(p)
      .when((q) => q.n === n && q.m === m && found > 0.5, () => ({ label: String(ask), tone: "teal" as const }))
      .when((q) => q.n === 0 && q.m === s && pick > 0.5, (q) => ({ label: String(zigzag(q)), tone: "gold" as const }))
      .when((q) => q.n === 0, (q) => ({ label: String(zigzag(q)), tone: "idle" as const }))
      .when((q) => q.n + q.m === s && aisle > 0.5, () => ({ label: null, tone: "aisle" as const }))
      .otherwise(() => ({ label: null, tone: "idle" as const }));

  return (
    <svg viewBox={PAI_VIEW} style={{ width: "100%", height: "100%" }}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      <text x={470} y={52} fill={HUE.gold} fontSize="21" fontWeight="bold">{fill(t.decodeTitle ?? "", slots)}</text>
      {map(ladder(s + 2), (v, i) => (
        <g key={i} opacity={grow(frame, 12 + i * 3, 16 + i * 3)}>
          <rect x={470 + i * RUNG} y={70} width={RUNG - 8} height={30} rx="6" fill={i === s && pick > 0.5 ? HUE.gold : "rgba(246,240,228,0.12)"} stroke={v > ask ? HUE.warn : HUE.muted} strokeDasharray={v > ask ? "4 3" : undefined} />
          <text x={470 + i * RUNG + (RUNG - 8) / 2} y={91} textAnchor="middle" fill={i === s && pick > 0.5 ? HUE.dark : HUE.ink} fontSize="16" fontWeight="bold">{v}</text>
        </g>
      ))}
      <text x={470} y={130} fill={HUE.gold} fontSize="18" opacity={pick}>{fill(t.ladderLine ?? "", slots)}</text>
      <text x={470} y={160} fill={HUE.ink} fontSize="19" opacity={grow(frame, 48, 54)}>{fill(t.rowLine ?? "", slots)}</text>
      <text x={470} y={188} fill={HUE.ink} fontSize="19" opacity={grow(frame, 56, 62)}>{fill(t.colLine ?? "", slots)}</text>
      <text x={470} y={220} fill={HUE.teal} fontSize="21" fontWeight="bold" opacity={found}>{fill(t.decodeStamp ?? "", slots)}</text>
      <text x={470} y={262} fill={HUE.warn} fontSize="18" fontWeight="bold" opacity={grow(frame, 80, 88)}>{fill(t.clashLine ?? "", clash)}</text>
      <text x={470} y={292} fill={HUE.teal} fontSize="18" fontWeight="bold" opacity={grow(frame, 90, 98)}>{t.uniqueLine}</text>
    </svg>
  );
}
