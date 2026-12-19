"use client";

import React from "react";
import { map, slice } from "lodash-es";
import { match } from "ts-pattern";
import type { CauSasandoConfig } from "@/data/schema/cauchy-lab";
import { fracText, showRat } from "./cau-rat";
import type { CauBisectRow } from "./cau-bisect";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/** The tuning so far, one row per step: g(k), a_k, f(k), the gap f(k) − g(k), and which test a_k passed. */
export function CauBisectTable({ config, rows, n, mark }: { readonly config: CauSasandoConfig; readonly rows: CauBisectRow[]; readonly n: number; readonly mark: string }) {
  const moveOf = (row: CauBisectRow) =>
    match(row)
      .with({ isUpper: true, isLower: true }, () => config.moveBoth)
      .with({ isUpper: true }, () => config.moveUpper)
      .otherwise(() => config.moveLower);
  const headCells = map([config.headN, config.headG, config.headA, config.headF, config.headGap, config.headMove], (h) => (
    <th key={h} className={cau.th()}>{h}</th>
  ));
  const bisectRows = map(slice(rows, 0, n + 1), (r) => {
    const isNow = r.n === n;
    const moveText = isNow ? "" : moveOf(r);
    return (
      <tr key={r.n}>
        <td className={cau.td({ now: isNow })}>{r.n}</td>
        <td className={cau.td({ now: isNow })}>{showRat(r.g, mark)}</td>
        <td className={cau.td({ now: isNow })}>{showRat(r.a, mark)}</td>
        <td className={cau.td({ now: isNow })}>{showRat(r.f, mark)}</td>
        <td className={cau.td({ now: isNow })}>{fracText(r.gap)}</td>
        <td className={cau.td({ now: isNow, className: "font-sans" })}>{moveText}</td>
      </tr>
    );
  });
  return (
    <div className="space-y-1.5">
      <span className={lab.label({ size: "xs", caps: true })}>{config.tableTitle}</span>
      <div className={cau.tableWrap()}>
        <table className={cau.table()}>
          <thead>
            <tr>
              {headCells}
            </tr>
          </thead>
          <tbody>
            {bisectRows}
          </tbody>
        </table>
      </div>
    </div>
  );
}
