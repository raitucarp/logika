"use client";

import React from "react";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntegerCalculateConfiguration, IntegerSlip, IntegerTex } from "@/data/schema/integers-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { balanceOf, boxText, checkTex, lessOrEqualSlips, pairText, signed } from "./integer-math";
import { addTex, lessOrEqualTex, multiplyTex, resultOf } from "./integer-calculate-tex";
import type { IntegerLogRow, steadiness } from "./use-integer-calculate";
import { integer } from "./IntegersLabs.styles";

interface WhenSteadyInput {
  now: IntegerLogRow;
  before: IntegerLogRow;
}

interface ResultProps {
  readonly configuration: IntegerCalculateConfiguration;
  readonly tex: IntegerTex;
  readonly operation: IntegerLogRow["operation"];
  readonly x: IntegerSlip;
  readonly y: IntegerSlip;
}

const INTEGER_CALCULATE_OUTCOME_OUTCOME_LINE = { className: "mt-2" } as const;

/** The operation computed from the two slips on the table, and the box (or verdict) it gives. */
export function IntegerCalculateOutcome({ configuration, tex, operation, x, y }: ResultProps) {
  const names = { x: `${configuration.xCaption} ${pairText(x)}`, y: `${configuration.yCaption} ${pairText(y)}` };
  const whenLessOrEqual = () => {
    const isOk = lessOrEqualSlips(x, y);
    return {
      tex: lessOrEqualTex(x, y),
      isOk,
      line: fill(isOk ? configuration.lessOrEqualYes : configuration.lessOrEqualNo, names),
    };
  };
  const otherwiseBody = () => {
    const slip = resultOf(operation, x, y);
    return {
      tex: operation === "mul" ? multiplyTex(tex, x, y) : addTex(tex, x, y),
      isOk: true,
      line: fill(configuration.resultLine, { box: boxText(slip), balance: signed(balanceOf(slip), true) }),
    };
  };
  const body = match(operation).with("leq", whenLessOrEqual).otherwise(otherwiseBody);
  return (
    <div className={integer.verdict({ ok: body.isOk })}>
      <FormulaBox className={integer.texBox()} tex={body.tex} />
      <RichLine className={INTEGER_CALCULATE_OUTCOME_OUTCOME_LINE.className} text={body.line} />
    </div>
  );
}

/** What a row of the log gives: a slip (+, ×) or a verdict (≤). */
const outcomeText = ({ operation, x, y }: IntegerLogRow) => {
  if (operation !== "leq") return pairText(resultOf(operation, x, y));
  return lessOrEqualSlips(x, y) ? "✓" : "✗";
};
const outcomeBox = ({ operation, x, y }: IntegerLogRow) =>
  operation === "leq" ? "" : boxText(resultOf(operation, x, y));

const INTEGER_CALCULATE_LOG = {
  okVerdict: { className: integer.verdict({ ok: true }) },
  outcomeLine: { className: "mt-2" },
  logFrame: { className: "overflow-x-auto" },
} as const;

interface LogRowProps {
  readonly rowIndex: number;
  readonly row: IntegerLogRow;
}

/** One calculation that was recorded. */
function LogRow({ rowIndex, row }: LogRowProps) {
  const logCellClassName = integer.logCell({ latest: rowIndex === 0 });
  return (
    <tr>
      <td className={logCellClassName}>{pairText(row.x)}</td>
      <td className={logCellClassName}>{pairText(row.y)}</td>
      <td className={logCellClassName}>{outcomeText(row)}</td>
      <td className={logCellClassName}>{outcomeBox(row)}</td>
    </tr>
  );
}

const renderHeadCell = (logHead: string) => (
  <th key={logHead} className={integer.logHead()}>
    {logHead}
  </th>
);

interface IntegerCalculateLogProps {
  readonly configuration: IntegerCalculateConfiguration;
  readonly log: IntegerLogRow[];
  readonly steady: ReturnType<typeof steadiness>;
}

/** The log of computations, newest first, and the well-definedness check on its two newest rows. */
export function IntegerCalculateLog({ configuration, log, steady }: IntegerCalculateLogProps) {
  const whenSteady = ({ now, before }: WhenSteadyInput) => {
    const steadyBox =
      now.operation !== "leq" ? (
        <FormulaBox
          className={integer.texBox()}
          tex={checkTex(resultOf(before.operation, before.x, before.y), resultOf(now.operation, now.x, now.y))}
        />
      ) : null;
    const steadyText = now.operation === "leq" ? configuration.steadyLessOrEqualLine : configuration.steadyLine;
    return (
      <div {...INTEGER_CALCULATE_LOG.okVerdict}>
        {steadyBox}
        <RichLine className={INTEGER_CALCULATE_LOG.outcomeLine.className} text={steadyText} />
      </div>
    );
  };
  const whenChanged = () => <RichLine className={integer.step()} text={configuration.changedLine} />;
  const line = match(steady)
    .with({ kind: "steady" }, whenSteady)
    .with({ kind: "changed" }, whenChanged)
    .otherwise(constant(null));
  const headCells = map(configuration.logHeads, renderHeadCell);
  const renderLogRow = (row: IntegerLogRow, index: number) => <LogRow key={index} rowIndex={index} row={row} />;
  const logRows = map(log, renderLogRow);
  return (
    <LabelledRow className={integer.panel()} label={configuration.logTitle} labelClassName={integer.stepHead()}>
      <div {...INTEGER_CALCULATE_LOG.logFrame}>
        <table className={integer.log()}>
          <thead>
            <tr>{headCells}</tr>
          </thead>
          <tbody>{logRows}</tbody>
        </table>
      </div>
      {line}
    </LabelledRow>
  );
}
