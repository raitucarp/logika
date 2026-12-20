"use client";

import React from "react";
import { filter, findIndex, includes, map, max, some } from "lodash-es";
import type { EquLink } from "@/data/schema/equinumerosity-lab";
import { type EquMatchRowsProps, H, TEAL, CORAL, EQU_MATCH_ROWS, Plate, Diner } from "./EquMatchRows-parts";

const PAD = 34;

interface StubCordProps {
  readonly lx: (id: string) => number;
  readonly from: string;
  readonly isLeftward: boolean;
  readonly col: number;
  readonly text: string;
}

/** A cord to a plate that lies off the drawn row. */
function StubCord({ lx, from, isLeftward, col, text }: StubCordProps) {
  const x = lx(from);
  const tx = x + (isLeftward ? -0.55 : 0.55) * col;
  return (
    <g>
      <line x1={x} {...EQU_MATCH_ROWS.stubLine} x2={tx} />
      <text x={tx} {...EQU_MATCH_ROWS.stubLabel}>
        {text}
      </text>
    </g>
  );
}

/** Two rows on the mat: diners above, plates below, and a cord for every link. Never a count, only cords. */
export function EquMatchRows(p: EquMatchRowsProps) {
  const longest = max(map([...p.left, ...p.right], ({ text }) => text.length)) ?? 2;
  const col = Math.max(58, Math.min(104, 20 + longest * 8.5));
  const cols = Math.max(p.left.length, p.right.length);
  const W = cols * col + 2 * PAD;
  const xOf = (n: number, i: number) => PAD + (cols - n) * (col / 2) + (i + 0.5) * col;
  const lx = (id: string) => xOf(p.left.length, findIndex(p.left, { id }));
  const rx = (id: string) => xOf(p.right.length, findIndex(p.right, { id }));
  const bad = ({ from, to }: EquLink) => includes(p.report.doubled, from) || some(p.report.shared, { to });
  const shown = ({ from, to }: EquLink) => findIndex(p.left, { id: from }) >= 0 && findIndex(p.right, { id: to }) >= 0;
  const more = p.moreMark ?? "…";

  const svgStyle: React.CSSProperties = { minWidth: Math.round(W * 0.85) };
  const linkLines = map(filter(p.links, shown), (l) => {
    const linkStroke = bad(l) ? CORAL : TEAL;
    const linkKey = `${l.from}>${l.to}`;
    return <line key={linkKey} x1={lx(l.from)} {...EQU_MATCH_ROWS.link} x2={rx(l.to)} stroke={linkStroke} />;
  });
  const stubLines = map(p.stubs ?? [], ({ from, isLeftward, text }) => {
    const stubKey = `stub-${from}`;
    return <StubCord key={stubKey} lx={lx} from={from} isLeftward={isLeftward} col={col} text={text} />;
  });
  const leftMarks = map(p.left, ({ id, text }, i) => <Diner key={id} xOf={xOf} p={p} i={i} id={id} text={text} />);
  const rightMarks = map(p.right, ({ id, text }, i) => <Plate key={id} xOf={xOf} p={p} i={i} id={id} text={text} />);
  const moreGuestsMarkX = W - 14;
  const leftDots = p.endless?.isLeft ? (
    <text x={moreGuestsMarkX} {...EQU_MATCH_ROWS.moreGuests}>
      {more}
    </text>
  ) : null;
  const morePlatesX = W - 14;
  const rightDots = p.endless?.isRight ? (
    <text x={morePlatesX} {...EQU_MATCH_ROWS.morePlates}>
      {more}
    </text>
  ) : null;
  const beforeDots = p.endless?.isRightBefore ? <text {...EQU_MATCH_ROWS.earlierPlates}>{more}</text> : null;
  const drawingViewBox = `0 0 ${W} ${H}`;
  return (
    <svg viewBox={drawingViewBox} {...EQU_MATCH_ROWS.drawing} style={svgStyle}>
      <text {...EQU_MATCH_ROWS.guestCaption}>{p.leftCaption}</text>
      <text {...EQU_MATCH_ROWS.plateCaption}>{p.rightCaption}</text>
      {linkLines}
      {stubLines}
      {leftMarks}
      {rightMarks}
      {leftDots}
      {rightDots}
      {beforeDots}
    </svg>
  );
}
