"use client";

import React from "react";
import { constant, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagonalSetsMode } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { columns, memberOf, valueOf } from "./diagonal-math";
import { diagonal } from "./DiagonalLabs.styles";
import type { DiagonalRow } from "@/data/schema/diagonal-lab-sets";

const whenNotOnDiagonal = () => "none" as const;
const whenClash = () => "clash" as const;
const whenCurrent = () => "asked" as const;
const otherwiseDiagonal = () => "diagonal" as const;

/** Ring of a cell: off the diagonal none; on it red when compared, teal when just asked, gold otherwise. */
const diagonalMark = (isOnDiagonal: boolean, isClash: boolean, isCurrent: boolean) =>
  match({ isOnDiagonal, isClash, isCurrent })
    .with({ isOnDiagonal: false }, whenNotOnDiagonal)
    .with({ isClash: true }, whenClash)
    .with({ isCurrent: true }, whenCurrent)
    .otherwise(otherwiseDiagonal);

interface DiagonalSetsArrayProps {
  readonly mode: DiagonalSetsMode;
  /** Sets of beats (member cells) or strike counts (value cells). */
  readonly hasValues: boolean;
  /** How many diagonal questions are answered. */
  readonly asked: number;
  /** The row number k being compared with the new row, or null. */
  readonly picked: number | null;
  readonly onPick: (rowNumber: number) => void;
  readonly unknownMark: string;
}

const otherwiseGap = () => ({ tone: "gap" as const, cellText: "" });
const whenCellNotReady = () => "later" as const;
const whenBuiltInside = () => "member" as const;
const otherwiseTone = () => "gap" as const;

/**
 * The source's array: row k lists the members of Z_k, member j in column j, gaps where j is missing (or,
 * for functions, the value f_k(j)). The diagonal is ringed in gold; the new row underneath is filled
 * by asking each row about its own number.
 */
export function DiagonalSetsArray({ mode, hasValues, asked, picked, onPick, unknownMark }: DiagonalSetsArrayProps) {
  const otherColumns = columns(mode.start, mode.columns);
  const style = { gridTemplateColumns: `minmax(3rem, auto) repeat(${mode.columns}, minmax(2rem, 1fr))` };
  const answered = (rowNumber: number) => rowNumber - mode.start < asked;
  const renderColumnHead = (otherColumn: number) => {
    const headKey = `h${otherColumn}`;
    return (
      <span key={headKey} className={diagonal.head({ lit: picked === otherColumn })}>
        {otherColumn}
      </span>
    );
  };

  const columnHeads = map(otherColumns, renderColumnHead);
  const renderRow = (row: DiagonalRow, index: number) => {
    const rowNumber = mode.start + index;
    const pickRow = () => onPick(rowNumber);
    const renderRowCell = (otherColumn: number) => {
      const mark = diagonalMark(
        otherColumn === rowNumber,
        picked === rowNumber && answered(rowNumber),
        rowNumber - mode.start === asked - 1
      );
      const isInside = hasValues || memberOf(row, otherColumn);
      const whenValues = () => ({ tone: "value" as const, cellText: valueOf(row, otherColumn) });
      const whenMemberInside = () => ({ tone: "member" as const, cellText: otherColumn });
      const { tone, cellText } = match({ hasValues, isInside })
        .with({ hasValues: true }, whenValues)
        .with({ isInside: true }, whenMemberInside)
        .otherwise(otherwiseGap);
      const cellClassName = diagonal.cell({ tone, mark });
      const cellKey = `${rowNumber}-${otherColumn}`;
      return (
        <span key={cellKey} className={cellClassName}>
          {cellText}
        </span>
      );
    };
    const rowCells = map(otherColumns, renderRowCell);
    const rowKey = `r${rowNumber}`;
    const rowButtonClassName = diagonal.rowLabel({ lit: picked === rowNumber, clickable: true });
    return (
      <React.Fragment key={rowKey}>
        <button type={BUTTON_TYPE} onClick={pickRow} className={rowButtonClassName}>
          <RichMathText text={row.label} />
        </button>
        {rowCells}
      </React.Fragment>
    );
  };
  const setRows = map(mode.rows, renderRow);
  const renderBuiltCell = (otherColumn: number) => {
    const isReady = answered(otherColumn);
    const row = mode.rows[otherColumn - mode.start];
    const isInside = isReady && row !== undefined && (hasValues || !memberOf(row, otherColumn));
    const label = hasValues && row ? valueOf(row, otherColumn) + 1 : otherColumn;
    const isBeyond = otherColumn - mode.start >= size(mode.rows);
    const tone = match({ isReady, isInside })
      .with({ isReady: false }, whenCellNotReady)
      .with({ isInside: true }, whenBuiltInside)
      .otherwise(otherwiseTone);
    const mark = match({ isReady, picked })
      .with({ isReady: false }, whenNotOnDiagonal)
      .with({ picked: otherColumn }, whenClash)
      .otherwise(whenCurrent);
    const builtClassName = diagonal.cell({ tone, mark });
    const builtText = match({ isReady, isInside, isBeyond })
      .with({ isReady: true, isInside: true }, constant(label))
      .with({ isReady: false, isBeyond: true }, constant(unknownMark))
      .otherwise(constant(""));
    const builtKey = `o${otherColumn}`;
    return (
      <span key={builtKey} className={builtClassName}>
        {builtText}
      </span>
    );
  };
  const builtCells = map(otherColumns, renderBuiltCell);
  return (
    <div className={diagonal.book()}>
      <div className={diagonal.grid()} style={style}>
        <span />
        {columnHeads}
        {setRows}
      </div>
      <div className={diagonal.tuneRow()}>
        <div className={diagonal.grid()} style={style}>
          <span className={diagonal.outLabel()}>
            <RichMathText text={mode.outLabel} />
          </span>
          {builtCells}
        </div>
      </div>
    </div>
  );
}
