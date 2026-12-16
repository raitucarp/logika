"use client";

import React from "react";
import { map, slice } from "lodash-es";
import type { CauSasandoConfig } from "@/data/schema/cauchy-lab";
import { fracText, showRat } from "./cau-rat";
import type { CauBisectRow } from "./cau-bisect";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/** The tuning so far, one row per step: g(k), a_k, f(k), the gap f(k) − g(k), and which test a_k passed. */
export function CauBisectTable({ config, rows, n, mark }: { config: CauSasandoConfig; rows: CauBisectRow[]; n: number; mark: string }) {
  const moveOf = (r: CauBisectRow) => (r.upper && r.lower ? config.moveBoth : r.upper ? config.moveUpper : config.moveLower);
  return (
    <div className="space-y-1.5">
      <span className={lab.label({ size: "xs", caps: true })}>{config.tableTitle}</span>
      <div className={cau.tableWrap()}>
        <table className={cau.table()}>
          <thead>
            <tr>
              {map([config.headN, config.headG, config.headA, config.headF, config.headGap, config.headMove], (h) => (
                <th key={h} className={cau.th()}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {map(slice(rows, 0, n + 1), (r) => {
              const now = r.n === n;
              return (
                <tr key={r.n}>
                  <td className={cau.td({ now })}>{r.n}</td>
                  <td className={cau.td({ now })}>{showRat(r.g, mark)}</td>
                  <td className={cau.td({ now })}>{showRat(r.a, mark)}</td>
                  <td className={cau.td({ now })}>{showRat(r.f, mark)}</td>
                  <td className={cau.td({ now })}>{fracText(r.gap)}</td>
                  <td className={cau.td({ now, className: "font-sans" })}>{now ? "" : moveOf(r)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
