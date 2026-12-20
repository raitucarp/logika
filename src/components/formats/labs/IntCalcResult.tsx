"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntCalcConfig, IntSlip, IntTex } from "@/data/schema/integers-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { balanceOf, boxText, checkTex, leqSlips, pairText, signed } from "./int-math";
import { addTex, leqTex, mulTex, resultOf } from "./int-calc-tex";
import type { IntLogRow, steadiness } from "./use-int-calc";
import { int } from "./IntegersLabs.styles";

interface ResultProps {
  readonly config: IntCalcConfig;
  readonly tex: IntTex;
  readonly op: IntLogRow["op"];
  readonly x: IntSlip;
  readonly y: IntSlip;
}

const INT_CALC_OUTCOME_OUTCOME_LINE = { className: "mt-2" } as const;

/** The operation computed from the two slips on the table, and the box (or verdict) it gives. */
export function IntCalcOutcome({ config, tex, op, x, y }: ResultProps) {
  const names = { x: `${config.xCaption} ${pairText(x)}`, y: `${config.yCaption} ${pairText(y)}` };
  const body = match(op)
    .with("leq", () => {
      const isOk = leqSlips(x, y);
      return { tex: leqTex(x, y), isOk, line: fill(isOk ? config.leqYes : config.leqNo, names) };
    })
    .otherwise(() => {
      const r = resultOf(op, x, y);
      return {
        tex: op === "mul" ? mulTex(tex, x, y) : addTex(tex, x, y),
        isOk: true,
        line: fill(config.resultLine, { box: boxText(r), balance: signed(balanceOf(r), true) }),
      };
    });
  return (
    <div className={int.verdict({ ok: body.isOk })}>
      <FormulaBox className={int.texBox()} tex={body.tex} />
      <RichLine className={INT_CALC_OUTCOME_OUTCOME_LINE.className} text={body.line} />
    </div>
  );
}

/** What a row of the log gives: a slip (+, ×) or a verdict (≤). */
const outcomeText = ({ op, x, y }: IntLogRow) => {
  if (op !== "leq") return pairText(resultOf(op, x, y));
  return leqSlips(x, y) ? "✓" : "✗";
};
const outcomeBox = ({ op, x, y }: IntLogRow) => (op === "leq" ? "" : boxText(resultOf(op, x, y)));

const INT_CALC_LOG = {
  okVerdict: { className: int.verdict({ ok: true }) },
  outcomeLine: { className: "mt-2" },
  logFrame: { className: "overflow-x-auto" },
} as const;

interface LogRowProps {
  readonly i: number;
  readonly row: IntLogRow;
}

/** One calculation that was recorded. */
function LogRow({ i, row }: LogRowProps) {
  const logCellClassName = int.logCell({ latest: i === 0 });
  return (
    <tr>
      <td className={logCellClassName}>{pairText(row.x)}</td>
      <td className={logCellClassName}>{pairText(row.y)}</td>
      <td className={logCellClassName}>{outcomeText(row)}</td>
      <td className={logCellClassName}>{outcomeBox(row)}</td>
    </tr>
  );
}

/** The log of computations, newest first, and the well-definedness check on its two newest rows. */
export function IntCalcLog({
  config,
  log,
  steady,
}: {
  readonly config: IntCalcConfig;
  readonly log: IntLogRow[];
  readonly steady: ReturnType<typeof steadiness>;
}) {
  const line = match(steady)
    .with({ kind: "steady" }, ({ now, before }) => {
      const steadyBox =
        now.op !== "leq" ? (
          <FormulaBox className={int.texBox()} tex={checkTex(resultOf(before.op, before.x, before.y), resultOf(now.op, now.x, now.y))} />
        ) : null;
      const steadyText = now.op === "leq" ? config.steadyLeqLine : config.steadyLine;
      return (
        <div {...INT_CALC_LOG.okVerdict}>
          {steadyBox}
          <RichLine className={INT_CALC_LOG.outcomeLine.className} text={steadyText} />
        </div>
      );
    })
    .with({ kind: "changed" }, () => <RichLine className={int.step()} text={config.changedLine} />)
    .otherwise(() => null);
  const headCells = map(config.logHeads, (h) => (
    <th key={h} className={int.logHead()}>
      {h}
    </th>
  ));
  const logRows = map(log, (row, i) => <LogRow key={i} i={i} row={row} />);
  return (
    <LabelledRow className={int.panel()} label={config.logTitle} labelClassName={int.stepHead()}>
      <div {...INT_CALC_LOG.logFrame}>
        <table className={int.log()}>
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
