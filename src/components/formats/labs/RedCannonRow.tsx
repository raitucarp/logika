"use client";

import React from "react";
import { map } from "lodash-es";
import type { Bit } from "./red-math";
import { red } from "./ReductionLabs.styles";

interface RedCannonRowProps {
  bits: Bit[];
  cannonWord: string;
  picked: number | null;
  onPick: (n: number) => void;
}

/** The row of numbered log cannons on the bank: cannon n puffs light and smoke iff s(n) = 1; the bit sits under its number. */
export function RedCannonRow({ bits, cannonWord, picked, onPick }: RedCannonRowProps) {
  return (
    <div className={red.bank()}>
      <div className={red.cannons()}>
        {map(bits, (b, i) => {
          const n = i + 1;
          const on = b === 1;
          return (
            <button key={n} type="button" aria-label={`${cannonWord} ${n}`} aria-pressed={on} onClick={() => onPick(n)} className={red.cannonCol()}>
              <span className={red.puff({ on })} />
              <span className={red.log({ tone: on ? "fire" : "silent", picked: picked === n })} />
              <span className={red.num({ on })}>{n}</span>
              <span className={red.bit({ tone: on ? "one" : "zero" })}>{b}</span>
            </button>
          );
        })}
        <span className={red.more()}>…</span>
      </div>
    </div>
  );
}
