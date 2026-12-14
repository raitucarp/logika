"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { FnbFormula } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { evalFormula } from "./fnb-formula-math";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbProbeTableProps {
  formulas: FnbFormula[];
  xs: number[];
  focus: number;
  onFocus: (x: number) => void;
}

/** Inputs across, one row per formula; the column of the slider's input is lit, and a click on a column moves the slider. */
export function FnbProbeTable({ formulas, xs, focus, onFocus }: FnbProbeTableProps) {
  const same = (x: number) => uniq(map(formulas, (f) => evalFormula(f, x))).length <= 1;
  return (
    <div className={fnb.tableWrap()}>
      <table className={fnb.table()}>
        <thead>
          <tr>
            <th className={fnb.th()}><MathTex tex="x" /></th>
            {map(xs, (x) => (
              <th key={x} className={fnb.th()}>
                <button type="button" onClick={() => onFocus(x)} className={fnb.node()} aria-label={`x = ${x}`}>{x}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {map(formulas, (f) => (
            <tr key={f.id}>
              <td className={fnb.td()}><MathTex tex={`${f.letter}(x)`} /></td>
              {map(xs, (x) => (
                <td key={x} className={fnb.td({ focus: x === focus })}>{evalFormula(f, x)}</td>
              ))}
            </tr>
          ))}
          <tr>
            <td className={fnb.td()}><MathTex tex="=" /></td>
            {map(xs, (x) => (
              <td key={x} className={fnb.td({ focus: x === focus })}>{same(x) ? "✓" : "✗"}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
