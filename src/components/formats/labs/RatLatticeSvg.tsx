"use client";

import React from "react";
import { isEqual, map, range, some } from "lodash-es";
import { match } from "ts-pattern";
import { isPair, windowPoints, writeNum, type RatPair } from "./rat-math";
import type { RatLattice } from "./use-rat-lattice";
import { MUTED, GOLD, TEAL, RED, S, LEFT, TOP, at, ClassLine, Tag } from "./RatLatticeSvg-parts";
import { RAT_LATTICE_SVG, LatticePoint } from "./RatLatticePoint";

interface RatLatticeSvgProps {
  readonly lattice: RatLattice;
  readonly n: number;
  readonly axisA: string;
  readonly axisB: string;
  readonly pairText: (p: RatPair) => string;
}

/** The pegboard of pairs ⟨a, b⟩: the row b = 0 crossed out, a picked class lit as a line through the origin. */
export function RatLatticeSvg({ lattice, n, axisA, axisB, pairText }: RatLatticeSvgProps) {
  const { first, second, firstClass, secondClass, win } = lattice;
  const span = 2 * n * S;
  const inFirst = (p: RatPair) => some(firstClass, (q) => isEqual(q, p));
  const inSecond = (p: RatPair) => some(secondClass, (q) => isEqual(q, p));
  const tone = (p: RatPair) =>
    match(p)
      .when(
        (q) => !isPair(q),
        () => "forbidden" as const,
      )
      .when(inFirst, () => "gold" as const)
      .when(inSecond, () => "teal" as const)
      .otherwise(() => "plain" as const);
  const origin = at(n, { a: 0, b: 0 });

  const firstLine = first ? <ClassLine n={n} p={first} color={GOLD} /> : null;
  const secondLine = second && secondClass.length > 0 ? <ClassLine n={n} p={second} color={TEAL} /> : null;
  const latticePoints = map(windowPoints(win), (p) => {
    const pointKey = `${p.a},${p.b}`;
    return <LatticePoint key={pointKey} n={n} p={p} tone={tone} pairText={pairText} lattice={lattice} />;
  });
  const firstRing = first ? <circle cx={at(n, first).x} cy={at(n, first).y} {...RAT_LATTICE_SVG.firstRing} /> : null;
  const secondRing = second ? <circle cx={at(n, second).x} cy={at(n, second).y} {...RAT_LATTICE_SVG.secondRing} /> : null;
  const firstTag = first ? <Tag n={n} p={first} text={pairText(first)} {...RAT_LATTICE_SVG.upperTag} /> : null;
  const secondTag = second ? <Tag n={n} p={second} text={pairText(second)} {...RAT_LATTICE_SVG.lowerTag} /> : null;
  const columnLabels = map(range(-n, n + 1, 2), (a) => {
    const columnNumberKey = `a${a}`;
    const columnNumber = { x: at(n, { a, b: 0 }).x, y: TOP + span + 26 };
    return (
      <text key={columnNumberKey} {...columnNumber} {...RAT_LATTICE_SVG.columnNumber}>
        {writeNum(a)}
      </text>
    );
  });
  const rowLabels = map(range(-n, n + 1, 2), (b) => {
    const rowFill = b === 0 ? RED : MUTED;
    const rowNumberKey = `b${b}`;
    const rowNumberY = at(n, { a: 0, b }).y + 5;
    return (
      <text key={rowNumberKey} {...RAT_LATTICE_SVG.rowNumber} y={rowNumberY} fill={rowFill}>
        {writeNum(b)}
      </text>
    );
  });
  const drawing = { viewBox: `0 0 ${LEFT + span + 18} ${TOP + span + 54}`, "aria-label": `${axisA} · ${axisB}` };
  const forbiddenRowY = origin.y - 11;
  const forbiddenLineX2 = LEFT + span + S / 2;
  const columnAxisY2 = TOP + span + S / 2;
  const columnNameY = TOP + span + 48;
  const rowNameX = origin.x + 8;
  return (
    <svg {...drawing} {...RAT_LATTICE_SVG.drawing}>
      <rect {...RAT_LATTICE_SVG.forbiddenRow} y={forbiddenRowY} width={span + S} />
      <line {...RAT_LATTICE_SVG.forbiddenLine} y1={origin.y} x2={forbiddenLineX2} y2={origin.y} />
      <line x1={origin.x} {...RAT_LATTICE_SVG.columnAxis} x2={origin.x} y2={columnAxisY2} />
      {firstLine}
      {secondLine}
      {latticePoints}
      {firstRing}
      {secondRing}
      {firstTag}
      {secondTag}
      {columnLabels}
      {rowLabels}
      <text x={LEFT + span} y={columnNameY} {...RAT_LATTICE_SVG.columnName}>
        {axisA}
      </text>
      <text x={rowNameX} {...RAT_LATTICE_SVG.rowName}>
        {axisB}
      </text>
    </svg>
  );
}
