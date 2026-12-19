"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { decodeSteps, ladder, zigzag } from "../labs/pai-math";
import { CabinetSvg } from "./pai-scene-cabinet";
import { HUE, PAI_VIEW, exampleOf, type DrawerCell } from "./pai-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const GRID = { x: 110, y: 44, cell: 52 };
const RUNG = 46;

const DECODE_SCENE = {
  rungBox: { y: 70, width: RUNG - 8, height: 30, rx: "6" },
  rungText: { y: 91, textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
  titleText: { x: 470, y: 52, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  headText: { x: 470, y: 130, fill: HUE.gold, fontSize: "18" },
  rowText: { x: 470, y: 160, fill: HUE.ink, fontSize: "19" },
  colText: { x: 470, y: 188, fill: HUE.ink, fontSize: "19" },
  decodedText: { x: 470, y: 220, fill: HUE.teal, fontSize: "21", fontWeight: "bold" },
  clashText: { x: 470, y: 262, fill: HUE.warn, fontSize: "18", fontWeight: "bold" },
  uniqueText: { x: 470, y: 292, fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

interface LadderRungsProps {
  readonly frame: number;
  readonly s: number;
  readonly pick: number;
  readonly ask: number;
}

/** The triangular numbers as a ladder; the last one not above the code is picked. */
function LadderRungs({ frame, s, pick, ask }: LadderRungsProps) {
  const ladderRungs = map(ladder(s + 2), (v, i) => {
    const rungFill = i === s && pick > 0.5 ? HUE.gold : "rgba(246,240,228,0.12)";
    const rungStroke = v > ask ? HUE.warn : HUE.muted;
    const rungDash = v > ask ? "4 3" : undefined;
    const rungTextFill = i === s && pick > 0.5 ? HUE.dark : HUE.ink;
    const rungOpacity = grow(frame, 12 + i * 3, 16 + i * 3);
    const rungBoxX = 470 + i * RUNG;
    const rungTextX = 470 + i * RUNG + (RUNG - 8) / 2;
    return (
      <g key={i} opacity={rungOpacity}>
        <rect x={rungBoxX} {...DECODE_SCENE.rungBox} fill={rungFill} stroke={rungStroke} strokeDasharray={rungDash} />
        <text x={rungTextX} {...DECODE_SCENE.rungText} fill={rungTextFill}>
          {v}
        </text>
      </g>
    );
  });
  return <>{ladderRungs}</>;
}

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
      .when(
        (q) => q.n === n && q.m === m && found > 0.5,
        () => ({ label: String(ask), tone: "teal" as const }),
      )
      .when(
        ({ n, m }) => n === 0 && m === s && pick > 0.5,
        (q) => ({ label: String(zigzag(q)), tone: "gold" as const }),
      )
      .when(
        ({ n }) => n === 0,
        (q) => ({ label: String(zigzag(q)), tone: "idle" as const }),
      )
      .when(
        ({ n, m }) => n + m === s && aisle > 0.5,
        () => ({ label: null, tone: "aisle" as const }),
      )
      .otherwise(() => ({ label: null, tone: "idle" as const }));

  const rowTextOpacity = grow(frame, 48, 54);
  const colTextOpacity = grow(frame, 56, 62);
  const clashTextOpacity = grow(frame, 80, 88);
  const uniqueTextOpacity = grow(frame, 90, 98);
  return (
    <svg viewBox={PAI_VIEW} style={FULL_SIZE}>
      <CabinetSvg {...GRID} size={size} cellOf={cellOf} rowsCaption={t.rowsCaption} colsCaption={t.colsCaption} />
      <text {...DECODE_SCENE.titleText}>{fill(t.decodeTitle ?? "", slots)}</text>
      <LadderRungs frame={frame} s={s} pick={pick} ask={ask} />
      <text {...DECODE_SCENE.headText} opacity={pick}>
        {fill(t.ladderLine ?? "", slots)}
      </text>
      <text {...DECODE_SCENE.rowText} opacity={rowTextOpacity}>
        {fill(t.rowLine ?? "", slots)}
      </text>
      <text {...DECODE_SCENE.colText} opacity={colTextOpacity}>
        {fill(t.colLine ?? "", slots)}
      </text>
      <text {...DECODE_SCENE.decodedText} opacity={found}>
        {fill(t.decodeStamp ?? "", slots)}
      </text>
      <text {...DECODE_SCENE.clashText} opacity={clashTextOpacity}>
        {fill(t.clashLine ?? "", clash)}
      </text>
      <text {...DECODE_SCENE.uniqueText} opacity={uniqueTextOpacity}>
        {t.uniqueLine}
      </text>
    </svg>
  );
}
