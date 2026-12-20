"use client";

import React from "react";
import { map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { DgnSetsMode } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { columns, memberOf, valueOf } from "./dgn-math";
import { dgn } from "./DiagonalLabs.styles";

/** Ring of a cell: off the diagonal none; on it red when compared, teal when just asked, gold otherwise. */
const diagMark = (isOnDiagonal: boolean, isClash: boolean, isCurrent: boolean) =>
  match({ isOnDiagonal, isClash, isCurrent })
    .with({ isOnDiagonal: false }, () => "none" as const)
    .with({ isClash: true }, () => "clash" as const)
    .with({ isCurrent: true }, () => "asked" as const)
    .otherwise(() => "diagonal" as const);

interface DgnSetsArrayProps {
  readonly mode: DgnSetsMode;
  /** Sets of beats (member cells) or strike counts (value cells). */
  readonly hasValues: boolean;
  /** How many diagonal questions are answered. */
  readonly asked: number;
  /** The row number k being compared with the new row, or null. */
  readonly picked: number | null;
  readonly onPick: (k: number) => void;
  readonly unknownMark: string;
}

/**
 * The source's array: row k lists the members of Z_k, member j in column j, gaps where j is missing (or,
 * for functions, the value f_k(j)). The diagonal is ringed in gold; the new row underneath is filled
 * by asking each row about its own number.
 */
export function DgnSetsArray({ mode, hasValues, asked, picked, onPick, unknownMark }: DgnSetsArrayProps) {
  const cols = columns(mode.start, mode.cols);
  const style = { gridTemplateColumns: `minmax(3rem, auto) repeat(${mode.cols}, minmax(2rem, 1fr))` };
  const answered = (k: number) => k - mode.start < asked;

  const columnHeads = map(cols, (n) => {
    const headKey = `h${n}`;
    return (
      <span key={headKey} className={dgn.head({ lit: picked === n })}>
        {n}
      </span>
    );
  });
  const setRows = map(mode.rows, (row, i) => {
    const k = mode.start + i;
    const pickRow = () => onPick(k);
    const rowCells = map(cols, (n) => {
      const mark = diagMark(n === k, picked === k && answered(k), k - mode.start === asked - 1);
      const isInside = hasValues || memberOf(row, n);
      const { tone, cellText } = match({ hasValues, isInside })
        .with({ hasValues: true }, () => ({ tone: "value" as const, cellText: valueOf(row, n) }))
        .with({ isInside: true }, () => ({ tone: "member" as const, cellText: n }))
        .otherwise(() => ({ tone: "gap" as const, cellText: "" }));
      const cellClassName = dgn.cell({ tone, mark });
      const cellKey = `${k}-${n}`;
      return (
        <span key={cellKey} className={cellClassName}>
          {cellText}
        </span>
      );
    });
    const rowKey = `r${k}`;
    const rowButtonClassName = dgn.rowLabel({ lit: picked === k, clickable: true });
    return (
      <React.Fragment key={rowKey}>
        <button type={BUTTON_TYPE} onClick={pickRow} className={rowButtonClassName}>
          <RichMathText text={row.label} />
        </button>
        {rowCells}
      </React.Fragment>
    );
  });
  const builtCells = map(cols, (n) => {
    const isReady = answered(n);
    const row = mode.rows[n - mode.start];
    const isInside = isReady && row !== undefined && (hasValues || !memberOf(row, n));
    const label = hasValues && row ? valueOf(row, n) + 1 : n;
    const isBeyond = n - mode.start >= size(mode.rows);
    const tone = match({ isReady, isInside })
      .with({ isReady: false }, () => "later" as const)
      .with({ isInside: true }, () => "member" as const)
      .otherwise(() => "gap" as const);
    const mark = match({ isReady, picked })
      .with({ isReady: false }, () => "none" as const)
      .with({ picked: n }, () => "clash" as const)
      .otherwise(() => "asked" as const);
    const builtClassName = dgn.cell({ tone, mark });
    const builtText = match({ isReady, isInside, isBeyond })
      .with({ isReady: true, isInside: true }, () => label)
      .with({ isReady: false, isBeyond: true }, () => unknownMark)
      .otherwise(() => "");
    const builtKey = `o${n}`;
    return (
      <span key={builtKey} className={builtClassName}>
        {builtText}
      </span>
    );
  });
  return (
    <div className={dgn.book()}>
      <div className={dgn.grid()} style={style}>
        <span />
        {columnHeads}
        {setRows}
      </div>
      <div className={dgn.tuneRow()}>
        <div className={dgn.grid()} style={style}>
          <span className={dgn.outLabel()}>
            <RichMathText text={mode.outLabel} />
          </span>
          {builtCells}
        </div>
      </div>
    </div>
  );
}
