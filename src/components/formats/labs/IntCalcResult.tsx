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
  config: IntCalcConfig;
  tex: IntTex;
  op: IntLogRow["op"];
  x: IntSlip;
  y: IntSlip;
}

/** The operation computed from the two slips on the table, and the box (or verdict) it gives. */
export function IntCalcOutcome({ config, tex, op, x, y }: ResultProps) {
  const names = { x: `${config.xCaption} ${pairText(x)}`, y: `${config.yCaption} ${pairText(y)}` };
  const body = match(op)
    .with("leq", () => ({ tex: leqTex(x, y), ok: leqSlips(x, y), line: fill(leqSlips(x, y) ? config.leqYes : config.leqNo, names) }))
    .otherwise(() => {
      const r = resultOf(op, x, y);
      return { tex: op === "mul" ? mulTex(tex, x, y) : addTex(tex, x, y), ok: true, line: fill(config.resultLine, { box: boxText(r), balance: signed(balanceOf(r), true) }) };
    });
  return (
    <div className={int.verdict({ ok: body.ok })}>
      <div className={int.texBox()}><MathTex tex={body.tex} /></div>
      <p className="mt-2"><RichMathText text={body.line} /></p>
    </div>
  );
}

/** What a row of the log gives: a slip (+, ×) or a verdict (≤). */
const outcomeText = (row: IntLogRow) => (row.op === "leq" ? (leqSlips(row.x, row.y) ? "✓" : "✗") : pairText(resultOf(row.op, row.x, row.y)));
const outcomeBox = (row: IntLogRow) => (row.op === "leq" ? "" : boxText(resultOf(row.op, row.x, row.y)));

/** The log of computations, newest first, and the well-definedness check on its two newest rows. */
export function IntCalcLog({ config, log, steady }: { config: IntCalcConfig; log: IntLogRow[]; steady: ReturnType<typeof steadiness> }) {
  const line = match(steady)
    .with({ kind: "steady" }, (s) => (
      <div className={int.verdict({ ok: true })}>
        {s.now.op !== "leq" && (
          <div className={int.texBox()}>
            <MathTex tex={checkTex(resultOf(s.before.op, s.before.x, s.before.y), resultOf(s.now.op, s.now.x, s.now.y))} />
          </div>
        )}
        <p className="mt-2"><RichMathText text={s.now.op === "leq" ? config.steadyLeqLine : config.steadyLine} /></p>
      </div>
    ))
    .with({ kind: "changed" }, () => <p className={int.step()}><RichMathText text={config.changedLine} /></p>)
    .otherwise(() => null);
  return (
    <div className={int.panel()}>
      <span className={int.stepHead()}>{config.logTitle}</span>
      <div className="overflow-x-auto">
        <table className={int.log()}>
          <thead>
            <tr>{map(config.logHeads, (h) => <th key={h} className={int.logHead()}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {map(log, (row, i) => (
              <tr key={i}>
                <td className={int.logCell({ latest: i === 0 })}>{pairText(row.x)}</td>
                <td className={int.logCell({ latest: i === 0 })}>{pairText(row.y)}</td>
                <td className={int.logCell({ latest: i === 0 })}>{outcomeText(row)}</td>
                <td className={int.logCell({ latest: i === 0 })}>{outcomeBox(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {line}
    </div>
  );
}
