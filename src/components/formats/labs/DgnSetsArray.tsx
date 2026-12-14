"use client";

import React from "react";
import { map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { DgnSetsMode } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { columns, memberOf, valueOf } from "./dgn-math";
import { dgn } from "./DiagonalLabs.styles";

/** Ring of a cell: off the diagonal none; on it red when compared, teal when just asked, gold otherwise. */
const diagMark = (onDiag: boolean, clash: boolean, current: boolean) =>
  match({ onDiag, clash, current })
    .with({ onDiag: false }, () => "none" as const)
    .with({ clash: true }, () => "clash" as const)
    .with({ current: true }, () => "asked" as const)
    .otherwise(() => "diagonal" as const);

interface DgnSetsArrayProps {
  mode: DgnSetsMode;
  /** Sets of beats (member cells) or strike counts (value cells). */
  values: boolean;
  /** How many diagonal questions are answered. */
  asked: number;
  /** The row number k being compared with the new row, or null. */
  picked: number | null;
  onPick: (k: number) => void;
  unknownMark: string;
}

/**
 * The source's array: row k lists the members of Z_k, member j in column j, gaps where j is missing (or,
 * for functions, the value f_k(j)). The diagonal is ringed in gold; the new row underneath is filled
 * by asking each row about its own number.
 */
export function DgnSetsArray({ mode, values, asked, picked, onPick, unknownMark }: DgnSetsArrayProps) {
  const cols = columns(mode.start, mode.cols);
  const style = { gridTemplateColumns: `minmax(3rem, auto) repeat(${mode.cols}, minmax(2rem, 1fr))` };
  const answered = (k: number) => k - mode.start < asked;

  return (
    <div className={dgn.book()}>
      <div className={dgn.grid()} style={style}>
        <span />
        {map(cols, (n) => <span key={`h${n}`} className={dgn.head({ lit: picked === n })}>{n}</span>)}
        {map(mode.rows, (row, i) => {
          const k = mode.start + i;
          return (
            <React.Fragment key={`r${k}`}>
              <button type="button" onClick={() => onPick(k)} className={dgn.rowLabel({ lit: picked === k, clickable: true })}>
                <RichMathText text={row.label} />
              </button>
              {map(cols, (n) => {
                const mark = diagMark(n === k, picked === k && answered(k), k - mode.start === asked - 1);
                const inside = values || memberOf(row, n);
                return (
                  <span key={`${k}-${n}`} className={dgn.cell({ tone: values ? "value" : inside ? "member" : "gap", mark })}>
                    {values ? valueOf(row, n) : inside ? n : ""}
                  </span>
                );
              })}
            </React.Fragment>
          );
        })}
      </div>
      <div className={dgn.tuneRow()}>
        <div className={dgn.grid()} style={style}>
          <span className={dgn.outLabel()}><RichMathText text={mode.outLabel} /></span>
          {map(cols, (n) => {
            const ready = answered(n);
            const row = mode.rows[n - mode.start];
            const inside = ready && row !== undefined && (values || !memberOf(row, n));
            const label = values && row ? valueOf(row, n) + 1 : n;
            const beyond = n - mode.start >= size(mode.rows);
            return (
              <span key={`o${n}`} className={dgn.cell({ tone: !ready ? "later" : inside ? "member" : "gap", mark: ready ? (picked === n ? "clash" : "asked") : "none" })}>
                {ready ? (inside ? label : "") : beyond ? unknownMark : ""}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
