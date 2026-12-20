"use client";

import React from "react";
import { isEqual, map, range, some } from "lodash-es";
import { match } from "ts-pattern";
import { isPair, windowPoints, writeNumber, type RationalPair } from "./rational-math";
import type { RationalLattice } from "./use-rational-lattice";
import { MUTED, GOLD, TEAL, RED, CELL_SIZE, LEFT, TOP, at, ClassLine, Tag } from "./RationalLatticeSvg-parts";
import { RATIONAL_LATTICE_SVG, LatticePoint } from "./RationalLatticePoint";

interface RationalLatticeSvgProps {
  readonly lattice: RationalLattice;
  readonly halfSpan: number;
  readonly horizontalLabel: string;
  readonly verticalLabel: string;
  readonly pairText: (pair: RationalPair) => string;
}

const whenNotPairPair = () => "forbidden" as const;
const whenInFirst = () => "gold" as const;
const whenInSecond = () => "teal" as const;
const otherwisePlain = () => "plain" as const;

/** The pegboard of pairs ⟨a, b⟩: the row b = 0 crossed out, a picked class lit as a line through the origin. */
export function RationalLatticeSvg({
  lattice,
  halfSpan,
  horizontalLabel,
  verticalLabel,
  pairText,
}: RationalLatticeSvgProps) {
  const { first, second, firstClass, secondClass, win } = lattice;
  const span = 2 * halfSpan * CELL_SIZE;
  const inFirst = (pair: RationalPair) => {
    const isEqualOtherPair = (otherPair: RationalPair) => isEqual(otherPair, pair);
    return some(firstClass, isEqualOtherPair);
  };
  const inSecond = (pair: RationalPair) => {
    const isEqualOtherPair = (otherPair: RationalPair) => isEqual(otherPair, pair);
    return some(secondClass, isEqualOtherPair);
  };
  const tone = (pair: RationalPair) => {
    const isNotPairPair = (pair: RationalPair) => !isPair(pair);
    return match(pair)
      .when(isNotPairPair, whenNotPairPair)
      .when(inFirst, whenInFirst)
      .when(inSecond, whenInSecond)
      .otherwise(otherwisePlain);
  };
  const origin = at(halfSpan, { numerator: 0, denominator: 0 });

  const firstLine = first ? <ClassLine halfSpan={halfSpan} pair={first} color={GOLD} /> : null;
  const secondLine =
    second && secondClass.length > 0 ? <ClassLine halfSpan={halfSpan} pair={second} color={TEAL} /> : null;
  const renderLatticePoint = (pair: RationalPair) => {
    const pointKey = `${pair.numerator},${pair.denominator}`;
    return (
      <LatticePoint key={pointKey} halfSpan={halfSpan} pair={pair} tone={tone} pairText={pairText} lattice={lattice} />
    );
  };
  const latticePoints = map(windowPoints(win), renderLatticePoint);
  const firstRing = first ? (
    <circle cx={at(halfSpan, first).x} cy={at(halfSpan, first).y} {...RATIONAL_LATTICE_SVG.firstRing} />
  ) : null;
  const secondRing = second ? (
    <circle cx={at(halfSpan, second).x} cy={at(halfSpan, second).y} {...RATIONAL_LATTICE_SVG.secondRing} />
  ) : null;
  const firstTag = first ? (
    <Tag halfSpan={halfSpan} pair={first} text={pairText(first)} {...RATIONAL_LATTICE_SVG.upperTag} />
  ) : null;
  const secondTag = second ? (
    <Tag halfSpan={halfSpan} pair={second} text={pairText(second)} {...RATIONAL_LATTICE_SVG.lowerTag} />
  ) : null;
  const renderColumnLabel = (index: number) => {
    const columnNumberKey = `a${index}`;
    const columnNumber = { x: at(halfSpan, { numerator: index, denominator: 0 }).x, y: TOP + span + 26 };
    return (
      <text key={columnNumberKey} {...columnNumber} {...RATIONAL_LATTICE_SVG.columnNumber}>
        {writeNumber(index)}
      </text>
    );
  };
  const columnLabels = map(range(-halfSpan, halfSpan + 1, 2), renderColumnLabel);
  const renderRowLabel = (index: number) => {
    const rowFill = index === 0 ? RED : MUTED;
    const rowNumberKey = `b${index}`;
    const rowNumberY = at(halfSpan, { numerator: 0, denominator: index }).y + 5;
    return (
      <text key={rowNumberKey} {...RATIONAL_LATTICE_SVG.rowNumber} y={rowNumberY} fill={rowFill}>
        {writeNumber(index)}
      </text>
    );
  };
  const rowLabels = map(range(-halfSpan, halfSpan + 1, 2), renderRowLabel);
  const drawing = {
    viewBox: `0 0 ${LEFT + span + 18} ${TOP + span + 54}`,
    "aria-label": `${horizontalLabel} · ${verticalLabel}`,
  };
  const forbiddenRowY = origin.y - 11;
  const forbiddenLineX2 = LEFT + span + CELL_SIZE / 2;
  const columnAxisY2 = TOP + span + CELL_SIZE / 2;
  const columnNameY = TOP + span + 48;
  const rowNameX = origin.x + 8;
  return (
    <svg {...drawing} {...RATIONAL_LATTICE_SVG.drawing}>
      <rect {...RATIONAL_LATTICE_SVG.forbiddenRow} y={forbiddenRowY} width={span + CELL_SIZE} />
      <line {...RATIONAL_LATTICE_SVG.forbiddenLine} y1={origin.y} x2={forbiddenLineX2} y2={origin.y} />
      <line x1={origin.x} {...RATIONAL_LATTICE_SVG.columnAxis} x2={origin.x} y2={columnAxisY2} />
      {firstLine}
      {secondLine}
      {latticePoints}
      {firstRing}
      {secondRing}
      {firstTag}
      {secondTag}
      {columnLabels}
      {rowLabels}
      <text x={LEFT + span} y={columnNameY} {...RATIONAL_LATTICE_SVG.columnName}>
        {horizontalLabel}
      </text>
      <text x={rowNameX} {...RATIONAL_LATTICE_SVG.rowName}>
        {verticalLabel}
      </text>
    </svg>
  );
}
