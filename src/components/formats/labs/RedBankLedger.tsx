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

/** Kak Ros's notebook: one row per set of Iman's list (each set can be swapped), its recorded pattern, the diagonal marked, and the flipped diagonal under it. */
export function RedBankLedger({ config, names, presets, rows, diagBits, recorded, isDiagonalShown, onRow }: RedBankLedgerProps) {
  const numberHeads = map(range(1, diagBits.length + 1), (n) => <span key={n} className={red.bit({ tone: "head" })}>{n}</span>);
  const ledgerRows = map(rows, (bits, r) => {
    const changeRow = ({ target }: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => onRow(r, target.value);
    const setOptions = map(names.sets, ({ id, name }) => <option key={id} value={id}>{name}</option>);
    const rowBits = map(bits, (b, c) => <span key={c} className={red.bit({ tone: toneOf(r >= recorded, c === r, b) })}>{b}</span>);
    return (
      <div key={r} className={red.ledgerRow()}>
        <label className={red.ledgerHead()}>
          <RichMathText text={fill(names.listItem, { k: r + 1 })} />
          <select aria-label={fill(config.rowSelectLabel, { k: r + 1 })} value={presets[r]?.id} onChange={changeRow} className={red.select()}>
            {setOptions}
          </select>
        </label>
        {rowBits}
      </div>
    );
  });
  const flippedBits = map(diagBits, (b, c) => {
    const flipClassName = red.bit({ tone: isDiagonalShown ? "flip" : "blank" });
    return <span key={c} className={flipClassName}>{b}</span>;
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
