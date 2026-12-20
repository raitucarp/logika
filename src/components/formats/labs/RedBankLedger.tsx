"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { RedBankConfiguration, RedNames, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inverse-math-text";
import type { Bit } from "./red-math";
import { red } from "./ReductionLabs.styles";

interface RedBankLedgerProps {
  readonly configuration: RedBankConfiguration;
  readonly names: RedNames;
  readonly presets: RedSetPreset[];
  readonly rows: Bit[][];
  readonly diagonalBits: Bit[];
  readonly recorded: number;
  readonly isDiagonalShown: boolean;
  readonly onRow: (rowIndex: number, id: string) => void;
}

const whenBlank = () => "blank" as const;
const whenOnDiagonal = () => "diag" as const;
const whenBlast = () => "one" as const;
const otherwiseSilence = () => "zero" as const;

/** A recorded place: not yet fired, on the diagonal, a blast or a silence. */
const toneOf = (isBlank: boolean, isOnDiagonal: boolean, bit: Bit) =>
  match({ isBlank, isOnDiagonal, b: bit })
    .with({ isBlank: true }, whenBlank)
    .with({ isOnDiagonal: true }, whenOnDiagonal)
    .with({ b: 1 }, whenBlast)
    .otherwise(otherwiseSilence);

const RED_BANK_LEDGER_HEAD_BIT = { className: red.bit({ tone: "head" }) } as const;

interface LedgerRowProps {
  readonly onRow: (rowIndex: number, id: string) => void;
  readonly rowIndex: number;
  readonly names: RedNames;
  readonly bits: Bit[];
  readonly recorded: number;
  readonly configuration: RedBankConfiguration;
  readonly presets: RedSetPreset[];
}

/** One recorded row and the set it spells. */
function LedgerRow({ onRow, rowIndex, names, bits, recorded, configuration, presets }: LedgerRowProps) {
  const changeRow = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) =>
    onRow(rowIndex, target.value);
  const renderSet = ({ id, name }: RedSetPreset) => (
    <option key={id} value={id}>
      {name}
    </option>
  );
  const setOptions = map(names.sets, renderSet);
  const renderRowBit = (bit: Bit, index: number) => (
    <span key={index} className={red.bit({ tone: toneOf(rowIndex >= recorded, index === rowIndex, bit) })}>
      {bit}
    </span>
  );
  const rowBits = map(bits, renderRowBit);
  const listItemText = fill(names.listItem, { k: rowIndex + 1 });
  const rowSelectAriaLabel = fill(configuration.rowSelectLabel, { k: rowIndex + 1 });
  return (
    <div className={red.ledgerRow()}>
      <label className={red.ledgerHead()}>
        <RichMathText text={listItemText} />
        <select
          aria-label={rowSelectAriaLabel}
          value={presets[rowIndex]?.id}
          onChange={changeRow}
          className={red.select()}
        >
          {setOptions}
        </select>
      </label>
      {rowBits}
    </div>
  );
}

const renderNumberHead = (index: number) => (
  <span key={index} {...RED_BANK_LEDGER_HEAD_BIT}>
    {index}
  </span>
);

/** Kak Ros's notebook: one row per set of Iman's list (each set can be swapped), its recorded pattern, the diagonal marked, and the flipped diagonal under it. */
export function RedBankLedger({
  configuration,
  names,
  presets,
  rows,
  diagonalBits,
  recorded,
  isDiagonalShown,
  onRow,
}: RedBankLedgerProps) {
  const numberHeads = map(range(1, diagonalBits.length + 1), renderNumberHead);
  const renderLedgerRow = (bits: Bit[], index: number) => (
    <LedgerRow
      key={index}
      onRow={onRow}
      rowIndex={index}
      names={names}
      bits={bits}
      recorded={recorded}
      configuration={configuration}
      presets={presets}
    />
  );
  const ledgerRows = map(rows, renderLedgerRow);
  const renderFlippedBit = (bit: Bit, index: number) => {
    const flipClassName = red.bit({ tone: isDiagonalShown ? "flip" : "blank" });
    return (
      <span key={index} className={flipClassName}>
        {bit}
      </span>
    );
  };
  const flippedBits = map(diagonalBits, renderFlippedBit);
  return (
    <div className={red.ledger()}>
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{configuration.listLabel}</span>
        {numberHeads}
      </div>
      {ledgerRows}
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{configuration.diagonalRowLabel}</span>
        {flippedBits}
      </div>
    </div>
  );
}
