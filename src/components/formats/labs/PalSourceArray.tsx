"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { seatOf, type PalPlacement } from "./pal-math";
import { PalClanMark } from "./PalClanMark";
import { pal } from "./PairingAltLabs.styles";

interface PalSourceArrayProps {
  readonly config: PalBenchConfig;
  readonly names: PalNames;
  readonly bySeat: Record<string, PalPlacement>;
  readonly count: number;
  readonly isCodeMode: boolean;
  /** The clan row to light up. */
  readonly lit: number | null;
}

const PAL_SOURCE_ARRAY = {
  rowHead: { className: "inline-flex items-center gap-1" },
  clanMark: { size: 12 },
  columnsCaption: { className: "mt-1 text-xs text-ink-muted" },
} as const;

interface ClanRowProps {
  readonly config: PalBenchConfig;
  readonly n: number;
  readonly bySeat: Record<string, PalPlacement>;
  readonly count: number;
  readonly isCodeMode: boolean;
  readonly lit: number | null;
}

/** One clan and the seats of its members. */
function ClanRow({ config, n, bySeat, count, isCodeMode, lit }: ClanRowProps) {
  const rowSeats = map(range(config.arrayCols), (m) => {
    const seat = seatOf({ n, m });
    const p = bySeat[String(seat)];
    const tone = match({ p })
      .when(
        () => seat > config.seats,
        () => "far" as const,
      )
      .when(
        () => Boolean(p) && p.order === count - 1,
        () => "current" as const,
      )
      .when(
        () => Boolean(p) && p.order < count,
        () => "placed" as const,
      )
      .otherwise(() => "blank" as const);
    const seatText = isCodeMode ? seat - 1 : seat;
    const seatCellTitle = `⟨${n}, ${m}⟩`;
    return (
      <td key={m} className={pal.cell({ tone, lit: lit === n })} title={seatCellTitle}>
        {seatText}
      </td>
    );
  });
  const patternText = n === 0 ? config.rowPatternOdd : fill(config.rowPattern, { pow: 2 ** n });
  return (
    <tr>
      <th className={pal.th({ lit: lit === n })}>
        <span {...PAL_SOURCE_ARRAY.rowHead}>
          <PalClanMark n={n} {...PAL_SOURCE_ARRAY.clanMark} />
          {n}
        </span>
      </th>
      {rowSeats}
      <td className={pal.rowNote({ lit: lit === n })}>{patternText}</td>
    </tr>
  );
}

/**
 * The array of the source, filled in as the rowers sit: row n is clan n, column m is rower m, and the cell
 * holds the seat 2ⁿ(2m + 1) (or, in code mode, that seat minus one). Seats past the canoe shown are greyed.
 */
export function PalSourceArray({ config, names, bySeat, count, isCodeMode, lit }: PalSourceArrayProps) {
  const columnHeads = map(range(config.arrayCols), (m) => (
    <th key={m} className={pal.th()}>
      {m}
    </th>
  ));
  const clanRows = map(range(config.arrayRows), (n) => (
    <ClanRow key={n} config={config} n={n} bySeat={bySeat} count={count} isCodeMode={isCodeMode} lit={lit} />
  ));
  return (
    <div className={pal.array()}>
      <table className={pal.table()}>
        <thead>
          <tr>
            <th className={pal.th()}>
              <RichMathText text={names.rowsCaption} />
            </th>
            {columnHeads}
            <th className={pal.th()} />
          </tr>
        </thead>
        <tbody>{clanRows}</tbody>
      </table>
      <RichLine className={PAL_SOURCE_ARRAY.columnsCaption.className} text={names.colsCaption} />
    </div>
  );
}
