"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { RedBankConfig, RedNames, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import type { Bit } from "./red-math";
import { red } from "./ReductionLabs.styles";

interface RedBankLedgerProps {
  readonly config: RedBankConfig;
  readonly names: RedNames;
  readonly presets: RedSetPreset[];
  readonly rows: Bit[][];
  readonly diagBits: Bit[];
  readonly recorded: number;
  readonly isDiagonalShown: boolean;
  readonly onRow: (k: number, id: string) => void;
}

/** A recorded place: not yet fired, on the diagonal, a blast or a silence. */
const toneOf = (isBlank: boolean, isOnDiagonal: boolean, b: Bit) =>
  match({ isBlank, isOnDiagonal, b })
    .with({ isBlank: true }, () => "blank" as const)
    .with({ isOnDiagonal: true }, () => "diag" as const)
    .with({ b: 1 }, () => "one" as const)
    .otherwise(() => "zero" as const);

const RED_BANK_LEDGER_HEAD_BIT = { className: red.bit({ tone: "head" }) } as const;

interface LedgerRowProps {
  readonly onRow: (k: number, id: string) => void;
  readonly r: number;
  readonly names: RedNames;
  readonly bits: Bit[];
  readonly recorded: number;
  readonly config: RedBankConfig;
  readonly presets: RedSetPreset[];
}

/** One recorded row and the set it spells. */
function LedgerRow({ onRow, r, names, bits, recorded, config, presets }: LedgerRowProps) {
  const changeRow = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => onRow(r, target.value);
  const setOptions = map(names.sets, ({ id, name }) => (
    <option key={id} value={id}>
      {name}
    </option>
  ));
  const rowBits = map(bits, (b, c) => (
    <span key={c} className={red.bit({ tone: toneOf(r >= recorded, c === r, b) })}>
      {b}
    </span>
  ));
  const listItemText = fill(names.listItem, { k: r + 1 });
  const rowSelectAriaLabel = fill(config.rowSelectLabel, { k: r + 1 });
  return (
    <div className={red.ledgerRow()}>
      <label className={red.ledgerHead()}>
        <RichMathText text={listItemText} />
        <select aria-label={rowSelectAriaLabel} value={presets[r]?.id} onChange={changeRow} className={red.select()}>
          {setOptions}
        </select>
      </label>
      {rowBits}
    </div>
  );
}

/** Kak Ros's notebook: one row per set of Iman's list (each set can be swapped), its recorded pattern, the diagonal marked, and the flipped diagonal under it. */
export function RedBankLedger({ config, names, presets, rows, diagBits, recorded, isDiagonalShown, onRow }: RedBankLedgerProps) {
  const numberHeads = map(range(1, diagBits.length + 1), (n) => (
    <span key={n} {...RED_BANK_LEDGER_HEAD_BIT}>
      {n}
    </span>
  ));
  const ledgerRows = map(rows, (bits, r) => (
    <LedgerRow key={r} onRow={onRow} r={r} names={names} bits={bits} recorded={recorded} config={config} presets={presets} />
  ));
  const flippedBits = map(diagBits, (b, c) => {
    const flipClassName = red.bit({ tone: isDiagonalShown ? "flip" : "blank" });
    return (
      <span key={c} className={flipClassName}>
        {b}
      </span>
    );
  });
  return (
    <div className={red.ledger()}>
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{config.listLabel}</span>
        {numberHeads}
      </div>
      {ledgerRows}
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{config.diagonalRowLabel}</span>
        {flippedBits}
      </div>
    </div>
  );
}
