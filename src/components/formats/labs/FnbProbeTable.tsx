"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { FnbFormula } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { evalFormula } from "./fnb-formula-math";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbProbeTableProps {
  readonly formulas: FnbFormula[];
  readonly xs: number[];
  readonly focus: number;
  readonly onFocus: (x: number) => void;
}

const FNB_PROBE_TABLE = {
  inputHead: { tex: "x" },
  equals: { tex: "=" },
} as const;

interface AgreementRowProps {
  readonly xs: number[];
  readonly focus: number;
  readonly formulas: FnbFormula[];
}

/** Whether the formulas agree at each input. */
function AgreementRow({ xs, focus, formulas }: AgreementRowProps) {
  const same = (x: number) => uniq(map(formulas, (f) => evalFormula(f, x))).length <= 1;
  const agreementCells = map(xs, (x) => {
    const agreementMark = same(x) ? "✓" : "✗";
    return (
      <td key={x} className={fnb.td({ focus: x === focus })}>
        {agreementMark}
      </td>
    );
  });
  return (
    <tr>
      <td className={fnb.td()}>
        <MathTex {...FNB_PROBE_TABLE.equals} />
      </td>
      {agreementCells}
    </tr>
  );
}

interface FormulaRowProps {
  readonly xs: number[];
  readonly focus: number;
  readonly f: FnbFormula;
}

/** One formula and its value at each input. */
function FormulaRow({ xs, focus, f }: FormulaRowProps) {
  const valueCells = map(xs, (x) => (
    <td key={x} className={fnb.td({ focus: x === focus })}>
      {evalFormula(f, x)}
    </td>
  ));
  const valueTex = `${f.letter}(x)`;
  return (
    <tr>
      <td className={fnb.td()}>
        <MathTex tex={valueTex} />
      </td>
      {valueCells}
    </tr>
  );
}

/** Inputs across, one row per formula; the column of the slider's input is lit, and a click on a column moves the slider. */
export function FnbProbeTable({ formulas, xs, focus, onFocus }: FnbProbeTableProps) {
  const columnHeads = map(xs, (x) => {
    const focusThis = () => onFocus(x);
    const inputAriaLabel = `x = ${x}`;
    return (
      <th key={x} className={fnb.th()}>
        <button type={BUTTON_TYPE} onClick={focusThis} className={fnb.node()} aria-label={inputAriaLabel}>
          {x}
        </button>
      </th>
    );
  });
  const formulaRows = map(formulas, (f) => <FormulaRow key={f.id} xs={xs} focus={focus} f={f} />);

  return (
    <div className={fnb.tableWrap()}>
      <table className={fnb.table()}>
        <thead>
          <tr>
            <th className={fnb.th()}>
              <MathTex {...FNB_PROBE_TABLE.inputHead} />
            </th>
            {columnHeads}
          </tr>
        </thead>
        <tbody>
          {formulaRows}
          <AgreementRow xs={xs} focus={focus} formulas={formulas} />
        </tbody>
      </table>
    </div>
  );
}
