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
  config: RedBankConfig;
  names: RedNames;
  presets: RedSetPreset[];
  rows: Bit[][];
  diagBits: Bit[];
  recorded: number;
  diag: boolean;
  onRow: (k: number, id: string) => void;
}

/** A recorded place: not yet fired, on the diagonal, a blast or a silence. */
const toneOf = (blank: boolean, onDiagonal: boolean, b: Bit) =>
  match({ blank, onDiagonal, b })
    .with({ blank: true }, () => "blank" as const)
    .with({ onDiagonal: true }, () => "diag" as const)
    .with({ b: 1 }, () => "one" as const)
    .otherwise(() => "zero" as const);

/** Kak Ros's notebook: one row per set of Iman's list (each set can be swapped), its recorded pattern, the diagonal marked, and the flipped diagonal under it. */
export function RedBankLedger({ config, names, presets, rows, diagBits, recorded, diag, onRow }: RedBankLedgerProps) {
  return (
    <div className={red.ledger()}>
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{config.listLabel}</span>
        {map(range(1, diagBits.length + 1), (n) => <span key={n} className={red.bit({ tone: "head" })}>{n}</span>)}
      </div>
      {map(rows, (bits, r) => (
        <div key={r} className={red.ledgerRow()}>
          <label className={red.ledgerHead()}>
            <RichMathText text={fill(names.listItem, { k: r + 1 })} />
            <select aria-label={fill(config.rowSelectLabel, { k: r + 1 })} value={presets[r]?.id} onChange={(e) => onRow(r, e.target.value)} className={red.select()}>
              {map(names.sets, (p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {map(bits, (b, c) => <span key={c} className={red.bit({ tone: toneOf(r >= recorded, c === r, b) })}>{b}</span>)}
        </div>
      ))}
      <div className={red.ledgerRow()}>
        <span className={red.ledgerHead()}>{config.diagonalRowLabel}</span>
        {map(diagBits, (b, c) => <span key={c} className={red.bit({ tone: diag ? "flip" : "blank" })}>{b}</span>)}
      </div>
    </div>
  );
}
