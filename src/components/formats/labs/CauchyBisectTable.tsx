"use client";

import React from "react";
import { constant, map, slice } from "lodash-es";
import { match } from "ts-pattern";
import type { CauchySasandoConfiguration } from "@/data/schema/cauchy-lab";
import { LabelledRow } from "./LabelledRow";
import { fractionText, showRational } from "./cauchy-rational";
import type { CauchyBisectRow } from "./cauchy-bisect";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { cauchy } from "./CauchyLabs.styles";

interface BisectRowProps {
  readonly row: CauchyBisectRow;
  readonly stepNumber: number;
  readonly moveOf: (row: CauchyBisectRow) => string;
  readonly mark: string;
}

/** One halving: the interval, its middle and the half that is kept. */
function BisectRow({ row, stepNumber, moveOf, mark }: BisectRowProps) {
  const isNow = row.step === stepNumber;
  const moveText = isNow ? "" : moveOf(row);
  const moveCellClassName = cauchy.td({ now: isNow, className: "font-sans" });
  return (
    <tr>
      <td className={cauchy.td({ now: isNow })}>{row.step}</td>
      <td className={cauchy.td({ now: isNow })}>{showRational(row.lower, mark)}</td>
      <td className={cauchy.td({ now: isNow })}>{showRational(row.midpoint, mark)}</td>
      <td className={cauchy.td({ now: isNow })}>{showRational(row.upper, mark)}</td>
      <td className={cauchy.td({ now: isNow })}>{fractionText(row.gap)}</td>
      <td className={moveCellClassName}>{moveText}</td>
    </tr>
  );
}

const renderHeadCell = (heading: string) => (
  <th key={heading} className={cauchy.th()}>
    {heading}
  </th>
);

interface CauchyBisectTableProps {
  readonly configuration: CauchySasandoConfiguration;
  readonly rows: CauchyBisectRow[];
  readonly stepNumber: number;
  readonly mark: string;
}

/** The tuning so far, one row per step: g(k), a_k, f(k), the gap f(k) − g(k), and which test a_k passed. */
export function CauchyBisectTable({ configuration, rows, stepNumber, mark }: CauchyBisectTableProps) {
  const moveOf = (row: CauchyBisectRow) =>
    match(row)
      .with({ isUpper: true, isLower: true }, constant(configuration.moveBoth))
      .with({ isUpper: true }, constant(configuration.moveUpper))
      .otherwise(constant(configuration.moveLower));
  const headCells = map(
    [
      configuration.headStep,
      configuration.headLower,
      configuration.headMidpoint,
      configuration.headUpper,
      configuration.headGap,
      configuration.headMove,
    ],
    renderHeadCell
  );
  const renderBisectRow = (row: CauchyBisectRow) => (
    <BisectRow key={row.step} row={row} stepNumber={stepNumber} moveOf={moveOf} mark={mark} />
  );
  const bisectRows = map(slice(rows, 0, stepNumber + 1), renderBisectRow);
  return (
    <LabelledRow
      className={LAB_STACKS.close}
      label={configuration.tableTitle}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <div className={cauchy.tableWrap()}>
        <table className={cauchy.table()}>
          <thead>
            <tr>{headCells}</tr>
          </thead>
          <tbody>{bisectRows}</tbody>
        </table>
      </div>
    </LabelledRow>
  );
}
