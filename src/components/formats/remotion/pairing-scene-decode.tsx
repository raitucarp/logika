"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { decodeSteps, ladder, zigzag } from "../labs/pairing-math";
import { CabinetSvg } from "./pairing-scene-cabinet";
import { HUE, PAIRING_VIEW, exampleOf, type DrawerCell } from "./pairing-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import * as Drawing from "@/components/ui/Drawing";

interface Candidate {
  first: number;
  second: number;
}

interface MatchedDrawer {
  readonly first: number;
  readonly second: number;
}

interface IsFirstOfZeroInput {
  first: number;
}

const GRID = { x: 110, y: 44, cell: 52 };
const RUNG = 46;

const DECODE_SCENE = {
  rungBox: { y: 70, width: RUNG - 8, height: 30, rx: "6" },
  rungText: { y: 91, textAnchor: "middle", fontSize: "16", fontWeight: "bold" },
  titleText: { x: 470, y: 52, fill: HUE.gold, fontSize: "21", fontWeight: "bold" },
  headText: { x: 470, y: 130, fill: HUE.gold, fontSize: "18" },
  rowText: { x: 470, y: 160, fill: HUE.ink, fontSize: "19" },
  columnText: { x: 470, y: 188, fill: HUE.ink, fontSize: "19" },
  decodedText: { x: 470, y: 220, fill: HUE.teal, fontSize: "21", fontWeight: "bold" },
  clashText: { x: 470, y: 262, fill: HUE.warn, fontSize: "18", fontWeight: "bold" },
  uniqueText: { x: 470, y: 292, fill: HUE.teal, fontSize: "18", fontWeight: "bold" },
} as const;

interface LadderRungsProps {
  readonly frame: number;
  readonly diagonalIndex: number;
  readonly pick: number;
  readonly ask: number;
}

/** The triangular numbers as a ladder; the last one not above the code is picked. */
function LadderRungs({ frame, diagonalIndex, pick, ask }: LadderRungsProps) {
  const renderLadderRung = (triangularNumber: number, index: number) => {
    const rungFill = index === diagonalIndex && pick > 0.5 ? HUE.gold : "rgba(246,240,228,0.12)";
    const rungStroke = triangularNumber > ask ? HUE.warn : HUE.muted;
    const rungDash = triangularNumber > ask ? "4 3" : undefined;
    const rungTextFill = index === diagonalIndex && pick > 0.5 ? HUE.dark : HUE.ink;
    const rungOpacity = grow(frame, 12 + index * 3, 16 + index * 3);
    const rungBoxX = 470 + index * RUNG;
    const rungTextX = 470 + index * RUNG + (RUNG - 8) / 2;
    return (
      <g key={index} opacity={rungOpacity}>
        <rect x={rungBoxX} {...DECODE_SCENE.rungBox} fill={rungFill} stroke={rungStroke} strokeDasharray={rungDash} />
        <text x={rungTextX} {...DECODE_SCENE.rungText} fill={rungTextFill}>
          {triangularNumber}
        </text>
      </g>
    );
  };
  const ladderRungs = map(ladder(diagonalIndex + 2), renderLadderRung);
  return <>{ladderRungs}</>;
}

const whenTriangularHead = (matchedDrawer: MatchedDrawer) => ({
  label: String(zigzag(matchedDrawer)),
  tone: "gold" as const,
});
const isFirstOfZero = ({ first }: IsFirstOfZeroInput) => first === 0;
const whenFirstOfZero = (matchedDrawer: MatchedDrawer) => ({
  label: String(zigzag(matchedDrawer)),
  tone: "idle" as const,
});
const whenOnLitAisle = () => ({ label: null, tone: "aisle" as const });
const otherwiseIdleDrawer = () => ({ label: null, tone: "idle" as const });

/** Babak 3: Bu Darmi names a code; the largest triangular number not above it gives the aisle, then n and m; and n + m fails where g holds. */
export function DecodeScene({ frame, labels }: ActionProps) {
  const { size, target, ask } = exampleOf(labels);
  const { aisle: otherAisle, triangleNumber: head, first, second } = decodeSteps(ask);
  const slots = { code: ask, t: head, s: otherAisle, n: first, m: second };
  const pick = grow(frame, 30, 36);
  const aisle = grow(frame, 40, 46);
  const found = grow(frame, 66, 72);
  const clash = {
    a: `⟨${target.first}, ${target.second}⟩`,
    b: `⟨${target.second}, ${target.first}⟩`,
    code: target.first + target.second,
  };

  const cellOf = (drawer: MatchedDrawer): DrawerCell => {
    const isFoundDrawer = (candidate: Candidate) =>
      candidate.first === first && candidate.second === second && found > 0.5;
    const whenFoundDrawer = () => ({ label: String(ask), tone: "teal" as const });
    const isTriangularHead = ({ first, second }: Candidate) => first === 0 && second === otherAisle && pick > 0.5;
    const isOnLitAisle = ({ first, second }: Candidate) => first + second === otherAisle && aisle > 0.5;
    return match(drawer)
      .when(isFoundDrawer, whenFoundDrawer)
      .when(isTriangularHead, whenTriangularHead)
      .when(isFirstOfZero, whenFirstOfZero)
      .when(isOnLitAisle, whenOnLitAisle)
      .otherwise(otherwiseIdleDrawer);
  };

  const rowTextOpacity = grow(frame, 48, 54);
  const columnTextOpacity = grow(frame, 56, 62);
  const clashTextOpacity = grow(frame, 80, 88);
  const uniqueTextOpacity = grow(frame, 90, 98);
  return (
    <Drawing.Canvas viewBox={PAIRING_VIEW} style={FULL_SIZE}>
      <CabinetSvg
        {...GRID}
        size={size}
        cellOf={cellOf}
        rowsCaption={labels.rowsCaption}
        columnsCaption={labels.colsCaption}
      />
      <Drawing.Text {...DECODE_SCENE.titleText}>{fill(labels.decodeTitle ?? "", slots)}</Drawing.Text>
      <LadderRungs frame={frame} diagonalIndex={otherAisle} pick={pick} ask={ask} />
      <Drawing.Text {...DECODE_SCENE.headText} opacity={pick}>
        {fill(labels.ladderLine ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...DECODE_SCENE.rowText} opacity={rowTextOpacity}>
        {fill(labels.rowLine ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...DECODE_SCENE.columnText} opacity={columnTextOpacity}>
        {fill(labels.colLine ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...DECODE_SCENE.decodedText} opacity={found}>
        {fill(labels.decodeStamp ?? "", slots)}
      </Drawing.Text>
      <Drawing.Text {...DECODE_SCENE.clashText} opacity={clashTextOpacity}>
        {fill(labels.clashLine ?? "", clash)}
      </Drawing.Text>
      <Drawing.Text {...DECODE_SCENE.uniqueText} opacity={uniqueTextOpacity}>
        {labels.uniqueLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
