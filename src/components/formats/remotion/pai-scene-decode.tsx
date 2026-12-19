"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit";
import { fill } from "../labs/inv-math";
import { decodeSteps, ladder, zigzag } from "../labs/pai-math";
import { CabinetSvg, HUE, PAI_VIEW, exampleOf, type DrawerCell } from "./pai-scene-kit";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 110, y: 44, cell: 52 };
const RUNG = 46;

/** Babak 3: Bu Darmi names a code; the largest triangular number not above it gives the aisle, then n and m; and n + m fails where g holds. */
export function DecodeScene({ frame, t }: ActProps) {
  const { size, target, ask } = exampleOf(t);
  const { s, t: head, n, m } = decodeSteps(ask);
  const slots = { code: ask, t: head, s, n, m };
  const pick = grow(frame, 30, 36);
  const aisle = grow(frame, 40, 46);
  const found = grow(frame, 66, 72);
  const clash = { a: `⟨${target.n}, ${target.m}⟩`, b: `⟨${target.m}, ${target.n}⟩`, code: target.n + target.m };

  const cellOf = (p: { readonly n: number; readonly m: number }): DrawerCell =>
    match(p)
      .when((q) => q.n === n && q.m === m && found > 0.5, () => ({ label: String(ask), tone: "teal" as const }))
      .when(({ n, m }) => n === 0 && m === s && pick > 0.5, (q) => ({ label: String(zigzag(q)), tone: "gold" as const }))
      .when(({ n }) => n === 0, (q) => ({ label: String(zigzag(q)), tone: "idle" as const }))
      .when(({ n, m }) => n + m === s && aisle > 0.5, () => ({ label: null, tone: "aisle" as const }))
      .otherwise(() => ({ label: null, tone: "idle" as const }));

  const ladderRungs = map(ladder(s + 2), (v, i) => {
    const rungFill = i === s && pick > 0.5 ? HUE.gold : "rgba(246,240,228,0.12)";
    const rungStroke = v > ask ? HUE.warn : HUE.muted;
    const rungDash = v > ask ? "4 3" : undefined;
    const rungTextFill = i === s && pick > 0.5 ? HUE.dark : HUE.ink;
    return (
      <g key={i} opacity={grow(frame, 12 + i * 3, 16 + i * 3)}>
        <rect x={470 + i * RUNG} y={70} width={RUNG - 8} height={30} rx="6" fill={rungFill} stroke={rungStroke} strokeDasharray={rungDash} />
        <text x={470 + i * RUNG + (RUNG - 8) / 2} y={91} textAnchor="middle" fill={rungTextFill} fontSize="16" fontWeight="bold">{v}</text>
      </g>
    );
  });
  return (
    <svg viewBox={PAI_VIEW} style={FULL_SIZE}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      <text x={470} y={52} fill={HUE.gold} fontSize="21" fontWeight="bold">{fill(t.decodeTitle ?? "", slots)}</text>
      {ladderRungs}
      <text x={470} y={130} fill={HUE.gold} fontSize="18" opacity={pick}>{fill(t.ladderLine ?? "", slots)}</text>
      <text x={470} y={160} fill={HUE.ink} fontSize="19" opacity={grow(frame, 48, 54)}>{fill(t.rowLine ?? "", slots)}</text>
      <text x={470} y={188} fill={HUE.ink} fontSize="19" opacity={grow(frame, 56, 62)}>{fill(t.colLine ?? "", slots)}</text>
      <text x={470} y={220} fill={HUE.teal} fontSize="21" fontWeight="bold" opacity={found}>{fill(t.decodeStamp ?? "", slots)}</text>
      <text x={470} y={262} fill={HUE.warn} fontSize="18" fontWeight="bold" opacity={grow(frame, 80, 88)}>{fill(t.clashLine ?? "", clash)}</text>
      <text x={470} y={292} fill={HUE.teal} fontSize="18" fontWeight="bold" opacity={grow(frame, 90, 98)}>{t.uniqueLine}</text>
    </svg>
  );
}
