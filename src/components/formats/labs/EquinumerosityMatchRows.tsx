"use client";

import React from "react";
import { filter, findIndex, includes, map, max, some } from "lodash-es";
import type { EquinumerosityLink } from "@/data/schema/equinumerosity-lab";
import { Plate, Diner } from "./EquinumerosityMatchRows-parts";
import {
  type EquinumerosityMatchRowsProps,
  DRAWING_HEIGHT,
  TEAL,
  CORAL,
  EQUINUMEROSITY_MATCH_ROWS,
} from "./equinumerosity-match-rows-drawing";
import type { RowMember } from "./equinumerosity-match-rows-drawing";

interface RenderStubLineInput {
  from: string;
  isLeftward: boolean;
  text: string;
}

const PAD = 34;

interface StubCordProps {
  readonly labelX: (id: string) => number;
  readonly from: string;
  readonly isLeftward: boolean;
  readonly columnWidth: number;
  readonly text: string;
}

/** A cord to a plate that lies off the drawn row. */
function StubCord({ labelX, from, isLeftward, columnWidth, text }: StubCordProps) {
  const x = labelX(from);
  const targetX = x + (isLeftward ? -0.55 : 0.55) * columnWidth;
  return (
    <g>
      <line x1={x} {...EQUINUMEROSITY_MATCH_ROWS.stubLine} x2={targetX} />
      <text x={targetX} {...EQUINUMEROSITY_MATCH_ROWS.stubLabel}>
        {text}
      </text>
    </g>
  );
}

const readLength = ({ text }: RowMember) => text.length;

/** Two rows on the mat: diners above, plates below, and a cord for every link. Never a count, only cords. */
export function EquinumerosityMatchRows(rowsProps: EquinumerosityMatchRowsProps) {
  const longest = max(map([...rowsProps.left, ...rowsProps.right], readLength)) ?? 2;
  const column = Math.max(58, Math.min(104, 20 + longest * 8.5));
  const columns = Math.max(rowsProps.left.length, rowsProps.right.length);
  const drawingWidth = columns * column + 2 * PAD;
  const xOf = (memberCount: number, index: number) =>
    PAD + (columns - memberCount) * (column / 2) + (index + 0.5) * column;
  const labelX = (id: string) => xOf(rowsProps.left.length, findIndex(rowsProps.left, { id }));
  const radiusX = (id: string) => xOf(rowsProps.right.length, findIndex(rowsProps.right, { id }));
  const bad = ({ from, to }: EquinumerosityLink) =>
    includes(rowsProps.report.doubled, from) || some(rowsProps.report.shared, { to });
  const shown = ({ from, to }: EquinumerosityLink) =>
    findIndex(rowsProps.left, { id: from }) >= 0 && findIndex(rowsProps.right, { id: to }) >= 0;
  const more = rowsProps.moreMark ?? "…";

  const svgStyle: React.CSSProperties = { minWidth: Math.round(drawingWidth * 0.85) };
  const renderLink = (link: EquinumerosityLink) => {
    const linkStroke = bad(link) ? CORAL : TEAL;
    const linkKey = `${link.from}>${link.to}`;
    return (
      <line
        key={linkKey}
        x1={labelX(link.from)}
        {...EQUINUMEROSITY_MATCH_ROWS.link}
        x2={radiusX(link.to)}
        stroke={linkStroke}
      />
    );
  };
  const linkLines = map(filter(rowsProps.links, shown), renderLink);
  const renderStubLine = ({ from, isLeftward, text }: RenderStubLineInput) => {
    const stubKey = `stub-${from}`;
    return (
      <StubCord key={stubKey} labelX={labelX} from={from} isLeftward={isLeftward} columnWidth={column} text={text} />
    );
  };
  const stubLines = map(rowsProps.stubs ?? [], renderStubLine);
  const renderLeftMark = ({ id, text }: RowMember, index: number) => (
    <Diner key={id} xOf={xOf} rowsProps={rowsProps} memberIndex={index} id={id} text={text} />
  );
  const leftMarks = map(rowsProps.left, renderLeftMark);
  const renderRightMark = ({ id, text }: RowMember, index: number) => (
    <Plate key={id} xOf={xOf} rowsProps={rowsProps} memberIndex={index} id={id} text={text} />
  );
  const rightMarks = map(rowsProps.right, renderRightMark);
  const moreGuestsMarkX = drawingWidth - 14;
  const leftDots = rowsProps.endless?.isLeft ? (
    <text x={moreGuestsMarkX} {...EQUINUMEROSITY_MATCH_ROWS.moreGuests}>
      {more}
    </text>
  ) : null;
  const morePlatesX = drawingWidth - 14;
  const rightDots = rowsProps.endless?.isRight ? (
    <text x={morePlatesX} {...EQUINUMEROSITY_MATCH_ROWS.morePlates}>
      {more}
    </text>
  ) : null;
  const beforeDots = rowsProps.endless?.isRightBefore ? (
    <text {...EQUINUMEROSITY_MATCH_ROWS.earlierPlates}>{more}</text>
  ) : null;
  const drawingViewBox = `0 0 ${drawingWidth} ${DRAWING_HEIGHT}`;
  return (
    <svg viewBox={drawingViewBox} {...EQUINUMEROSITY_MATCH_ROWS.drawing} style={svgStyle}>
      <text {...EQUINUMEROSITY_MATCH_ROWS.guestCaption}>{rowsProps.leftCaption}</text>
      <text {...EQUINUMEROSITY_MATCH_ROWS.plateCaption}>{rowsProps.rightCaption}</text>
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
