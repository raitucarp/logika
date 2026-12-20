"use client";

import React from "react";
import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingAlternativeBenchConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { seatOf, type PairingAlternativePlacement } from "./pairing-alternative-math";
import { PairingAlternativeClanMark } from "./PairingAlternativeClanMark";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface PairingAlternativeSourceArrayProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly names: PairingAlternativeNames;
  readonly bySeat: Record<string, PairingAlternativePlacement>;
  readonly count: number;
  readonly isCodeMode: boolean;
  /** The clan row to light up. */
  readonly lit: number | null;
}

const PAIRING_ALTERNATIVE_SOURCE_ARRAY = {
  rowHead: { className: "inline-flex items-center gap-1" },
  clanMark: { size: 12 },
  columnsCaption: { className: "mt-1 text-xs text-ink-muted" },
} as const;

interface ClanRowProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly clanIndex: number;
  readonly bySeat: Record<string, PairingAlternativePlacement>;
  readonly count: number;
  readonly isCodeMode: boolean;
  readonly lit: number | null;
}

const whenSeatAboveSeats = () => "far" as const;
const whenLatestSeat = () => "current" as const;
const whenPlacedSeat = () => "placed" as const;
const otherwiseTone = () => "blank" as const;

/** One clan and the seats of its members. */
function ClanRow({ configuration, clanIndex, bySeat, count, isCodeMode, lit }: ClanRowProps) {
  const renderRowSeat = (index: number) => {
    const seat = seatOf({ first: clanIndex, second: index });
    const placement = bySeat[String(seat)];
    const isLatestSeat = () => Boolean(placement) && placement.order === count - 1;
    const isPlacedSeat = () => Boolean(placement) && placement.order < count;
    const tone = match({ p: placement })
      .when(constant(seat > configuration.seats), whenSeatAboveSeats)
      .when(isLatestSeat, whenLatestSeat)
      .when(isPlacedSeat, whenPlacedSeat)
      .otherwise(otherwiseTone);
    const seatText = isCodeMode ? seat - 1 : seat;
    const seatCellTitle = `⟨${clanIndex}, ${index}⟩`;
    return (
      <td key={index} className={pairingAlternative.cell({ tone, lit: lit === clanIndex })} title={seatCellTitle}>
        {seatText}
      </td>
    );
  };
  const rowSeats = map(range(configuration.arrayColumns), renderRowSeat);
  const patternText =
    clanIndex === 0 ? configuration.rowPatternOdd : fill(configuration.rowPattern, { pow: 2 ** clanIndex });
  return (
    <tr>
      <th className={pairingAlternative.th({ lit: lit === clanIndex })}>
        <span {...PAIRING_ALTERNATIVE_SOURCE_ARRAY.rowHead}>
          <PairingAlternativeClanMark clanIndex={clanIndex} {...PAIRING_ALTERNATIVE_SOURCE_ARRAY.clanMark} />
          {clanIndex}
        </span>
      </th>
      {rowSeats}
      <td className={pairingAlternative.rowNote({ lit: lit === clanIndex })}>{patternText}</td>
    </tr>
  );
}

const renderColumnHead = (index: number) => (
  <th key={index} className={pairingAlternative.th()}>
    {index}
  </th>
);

/**
 * The array of the source, filled in as the rowers sit: row n is clan n, column m is rower m, and the cell
 * holds the seat 2ⁿ(2m + 1) (or, in code mode, that seat minus one). Seats past the canoe shown are greyed.
 */
export function PairingAlternativeSourceArray({
  configuration,
  names,
  bySeat,
  count,
  isCodeMode,
  lit,
}: PairingAlternativeSourceArrayProps) {
  const columnHeads = map(range(configuration.arrayColumns), renderColumnHead);
  const renderClanRow = (arrayRowIndex: number) => (
    <ClanRow
      key={arrayRowIndex}
      configuration={configuration}
      clanIndex={arrayRowIndex}
      bySeat={bySeat}
      count={count}
      isCodeMode={isCodeMode}
      lit={lit}
    />
  );
  const clanRows = map(range(configuration.arrayRows), renderClanRow);
  return (
    <div className={pairingAlternative.array()}>
      <table className={pairingAlternative.table()}>
        <thead>
          <tr>
            <th className={pairingAlternative.th()}>
              <RichMathText text={names.rowsCaption} />
            </th>
            {columnHeads}
            <th className={pairingAlternative.th()} />
          </tr>
        </thead>
        <tbody>{clanRows}</tbody>
      </table>
      <RichLine className={PAIRING_ALTERNATIVE_SOURCE_ARRAY.columnsCaption.className} text={names.columnsCaption} />
    </div>
  );
}
