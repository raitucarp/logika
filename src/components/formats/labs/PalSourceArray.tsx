"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { seatOf, type PalPlacement } from "./pal-math";
import { PalClanMark } from "./PalClanMark";
import { pal } from "./PairingAltLabs.styles";

interface PalSourceArrayProps {
  config: PalBenchConfig;
  names: PalNames;
  bySeat: Record<string, PalPlacement>;
  count: number;
  codeMode: boolean;
  /** The clan row to light up. */
  lit: number | null;
}

/**
 * The array of the source, filled in as the rowers sit: row n is clan n, column m is rower m, and the cell
 * holds the seat 2ⁿ(2m + 1) (or, in code mode, that seat minus one). Seats past the canoe shown are greyed.
 */
export function PalSourceArray({ config, names, bySeat, count, codeMode, lit }: PalSourceArrayProps) {
  return (
    <div className={pal.array()}>
      <table className={pal.table()}>
        <thead>
          <tr>
            <th className={pal.th()}><RichMathText text={names.rowsCaption} /></th>
            {map(range(config.arrayCols), (m) => <th key={m} className={pal.th()}>{m}</th>)}
            <th className={pal.th()} />
          </tr>
        </thead>
        <tbody>
          {map(range(config.arrayRows), (n) => (
            <tr key={n}>
              <th className={pal.th({ lit: lit === n })}>
                <span className="inline-flex items-center gap-1"><PalClanMark n={n} size={12} />{n}</span>
              </th>
              {map(range(config.arrayCols), (m) => {
                const seat = seatOf({ n, m });
                const p = bySeat[String(seat)];
                const tone = match({ p })
                  .when(() => seat > config.seats, () => "far" as const)
                  .when(() => Boolean(p) && p.order === count - 1, () => "current" as const)
                  .when(() => Boolean(p) && p.order < count, () => "placed" as const)
                  .otherwise(() => "blank" as const);
                return (
                  <td key={m} className={pal.cell({ tone, lit: lit === n })} title={`⟨${n}, ${m}⟩`}>
                    {codeMode ? seat - 1 : seat}
                  </td>
                );
              })}
              <td className={pal.rowNote({ lit: lit === n })}>
                {n === 0 ? config.rowPatternOdd : fill(config.rowPattern, { pow: 2 ** n })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1 text-xs text-ink-muted"><RichMathText text={names.colsCaption} /></p>
    </div>
  );
}
