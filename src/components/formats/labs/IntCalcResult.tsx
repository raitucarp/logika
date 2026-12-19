"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { IntCalcConfig, IntSlip, IntTex } from "@/data/schema/integers-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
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
      return { tex: op === "mul" ? mulTex(tex, x, y) : addTex(tex, x, y), isOk: true, line: fill(config.resultLine, { box: boxText(r), balance: signed(balanceOf(r), true) }) };
    });
  return (
    <div className={int.verdict({ ok: body.isOk })}>
      <div className={int.texBox()}><MathTex tex={body.tex} /></div>
      <p className="mt-2"><RichMathText text={body.line} /></p>
    </div>
  );
}

/** What a row of the log gives: a slip (+, ×) or a verdict (≤). */
const outcomeText = ({ op, x, y }: IntLogRow) => {
  if (op !== "leq") return pairText(resultOf(op, x, y));
  return leqSlips(x, y) ? "✓" : "✗";
};
const outcomeBox = ({ op, x, y }: IntLogRow) => (op === "leq" ? "" : boxText(resultOf(op, x, y)));

/** The log of computations, newest first, and the well-definedness check on its two newest rows. */
export function IntCalcLog({ config, log, steady }: { readonly config: IntCalcConfig; readonly log: IntLogRow[]; readonly steady: ReturnType<typeof steadiness> }) {
  const line = match(steady)
    .with({ kind: "steady" }, ({ now, before }) => {
      const steadyBox = now.op !== "leq" ? (
        <div className={int.texBox()}>
          <MathTex tex={checkTex(resultOf(before.op, before.x, before.y), resultOf(now.op, now.x, now.y))} />
        </div>
      ) : null;
      const steadyText = now.op === "leq" ? config.steadyLeqLine : config.steadyLine;
      return (
        <div className={int.verdict({ ok: true })}>
          {steadyBox}
          <p className="mt-2"><RichMathText text={steadyText} /></p>
        </div>
      );
    })
    .with({ kind: "changed" }, () => <p className={int.step()}><RichMathText text={config.changedLine} /></p>)
    .otherwise(() => null);
  const headCells = map(config.logHeads, (h) => <th key={h} className={int.logHead()}>{h}</th>);
  const logRows = map(log, (row, i) => (
    <tr key={i}>
      <td className={int.logCell({ latest: i === 0 })}>{pairText(row.x)}</td>
      <td className={int.logCell({ latest: i === 0 })}>{pairText(row.y)}</td>
      <td className={int.logCell({ latest: i === 0 })}>{outcomeText(row)}</td>
      <td className={int.logCell({ latest: i === 0 })}>{outcomeBox(row)}</td>
    </tr>
  ));
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.logTitle}</span>
      <div className="overflow-x-auto">
        <table className={int.log()}>
          <thead>
            <tr>{headCells}</tr>
          </thead>
          <tbody>
            {logRows}
          </tbody>
        </table>
      </div>
      {line}
    </div>
  );
}
