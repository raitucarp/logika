"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { FunctionBasicsFormula } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { evaluateFormula } from "./function-basics-formula-math";
import { functionBasics } from "./FunctionBasicsLabs.styles";

interface FunctionBasicsProbeTableProps {
  readonly formulas: FunctionBasicsFormula[];
  readonly xValues: number[];
  readonly focus: number;
  readonly onFocus: (x: number) => void;
}

const FUNCTION_BASICS_PROBE_TABLE = {
  inputHead: { tex: "x" },
  equals: { tex: "=" },
} as const;

interface AgreementRowProps {
  readonly xValues: number[];
  readonly focus: number;
  readonly formulas: FunctionBasicsFormula[];
}

/** Whether the formulas agree at each input. */
function AgreementRow({ xValues, focus, formulas }: AgreementRowProps) {
  const same = (x: number) => {
    const evaluateAtInput = (formula: FunctionBasicsFormula) => evaluateFormula(formula, x);
    return uniq(map(formulas, evaluateAtInput)).length <= 1;
  };
  const renderAgreementCell = (x: number) => {
    const agreementMark = same(x) ? "✓" : "✗";
    return (
      <td key={x} className={functionBasics.td({ focus: x === focus })}>
        {agreementMark}
      </td>
    );
  };
  const agreementCells = map(xValues, renderAgreementCell);
  return (
    <tr>
      <td className={functionBasics.td()}>
        <MathTex {...FUNCTION_BASICS_PROBE_TABLE.equals} />
      </td>
      {agreementCells}
    </tr>
  );
}

interface FormulaRowProps {
  readonly xValues: number[];
  readonly focus: number;
  readonly formula: FunctionBasicsFormula;
}

/** One formula and its value at each input. */
function FormulaRow({ xValues, focus, formula }: FormulaRowProps) {
  const renderValueCell = (x: number) => (
    <td key={x} className={functionBasics.td({ focus: x === focus })}>
      {evaluateFormula(formula, x)}
    </td>
  );
  const valueCells = map(xValues, renderValueCell);
  const valueTex = `${formula.letter}(x)`;
  return (
    <tr>
      <td className={functionBasics.td()}>
        <MathTex tex={valueTex} />
      </td>
      {valueCells}
    </tr>
  );
}

/** Inputs across, one row per formula; the column of the slider's input is lit, and a click on a column moves the slider. */
export function FunctionBasicsProbeTable({ formulas, xValues, focus, onFocus }: FunctionBasicsProbeTableProps) {
  const renderColumnHead = (x: number) => {
    const focusThis = () => onFocus(x);
    const inputAriaLabel = `x = ${x}`;
    return (
      <th key={x} className={functionBasics.th()}>
        <button type={BUTTON_TYPE} onClick={focusThis} className={functionBasics.node()} aria-label={inputAriaLabel}>
          {x}
        </button>
      </th>
    );
  };
  const columnHeads = map(xValues, renderColumnHead);
  const renderFormulaRow = (formula: FunctionBasicsFormula) => (
    <FormulaRow key={formula.id} xValues={xValues} focus={focus} formula={formula} />
  );
  const formulaRows = map(formulas, renderFormulaRow);

  return (
    <div className={functionBasics.tableWrap()}>
      <table className={functionBasics.table()}>
        <thead>
          <tr>
            <th className={functionBasics.th()}>
              <MathTex {...FUNCTION_BASICS_PROBE_TABLE.inputHead} />
            </th>
            {columnHeads}
          </tr>
        </thead>
        <tbody>
          {formulaRows}
          <AgreementRow xValues={xValues} focus={focus} formulas={formulas} />
        </tbody>
      </table>
    </div>
  );
}
