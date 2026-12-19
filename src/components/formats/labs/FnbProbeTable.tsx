"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { FnbFormula } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { evalFormula } from "./fnb-formula-math";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbProbeTableProps {
  readonly formulas: FnbFormula[];
  readonly xs: number[];
  readonly focus: number;
  readonly onFocus: (x: number) => void;
}

/** Inputs across, one row per formula; the column of the slider's input is lit, and a click on a column moves the slider. */
export function FnbProbeTable({ formulas, xs, focus, onFocus }: FnbProbeTableProps) {
  const same = (x: number) => uniq(map(formulas, (f) => evalFormula(f, x))).length <= 1;
  const columnHeads = map(xs, (x) => {
    const focusThis = () => onFocus(x);
    return (
      <th key={x} className={fnb.th()}>
        <button type="button" onClick={focusThis} className={fnb.node()} aria-label={`x = ${x}`}>{x}</button>
      </th>
    );
  });
  const formulaRows = map(formulas, (f) => {
    const valueCells = map(xs, (x) => (
      <td key={x} className={fnb.td({ focus: x === focus })}>{evalFormula(f, x)}</td>
    ));
    return (
      <tr key={f.id}>
        <td className={fnb.td()}><MathTex tex={`${f.letter}(x)`} /></td>
        {valueCells}
      </tr>
    );
  });
  const agreementCells = map(xs, (x) => {
    const agreementMark = same(x) ? "✓" : "✗";
    return (
      <td key={x} className={fnb.td({ focus: x === focus })}>{agreementMark}</td>
    );
  });
  return (
    <div className={fnb.tableWrap()}>
      <table className={fnb.table()}>
        <thead>
          <tr>
            <th className={fnb.th()}><MathTex tex="x" /></th>
            {columnHeads}
          </tr>
        </thead>
        <tbody>
          {formulaRows}
          <tr>
            <td className={fnb.td()}><MathTex tex="=" /></td>
            {agreementCells}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
