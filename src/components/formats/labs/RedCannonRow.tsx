"use client";

import React from "react";
import { map } from "lodash-es";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { Bit } from "./red-math";
import { red } from "./ReductionLabs.styles";

interface RedCannonRowProps {
  readonly bits: Bit[];
  readonly cannonWord: string;
  readonly picked: number | null;
  readonly onPick: (n: number) => void;
}

/** The row of numbered log cannons on the bank: cannon n puffs light and smoke iff s(n) = 1; the bit sits under its number. */
export function RedCannonRow({ bits, cannonWord, picked, onPick }: RedCannonRowProps) {
  const cannonButtons = map(bits, (b, i) => {
    const n = i + 1;
    const isOn = b === 1;
    const pickCannon = () => onPick(n);
    const logClassName = red.log({ tone: isOn ? "fire" : "silent", picked: picked === n });
    const bitClassName = red.bit({ tone: isOn ? "one" : "zero" });
    const cannonAriaLabel = `${cannonWord} ${n}`;
    return (
      <button key={n} type={BUTTON_TYPE} aria-label={cannonAriaLabel} aria-pressed={isOn} onClick={pickCannon} className={red.cannonCol()}>
        <span className={red.puff({ on: isOn })} />
        <span className={logClassName} />
        <span className={red.num({ on: isOn })}>{n}</span>
        <span className={bitClassName}>{b}</span>
      </button>
    );
  });
  return (
    <div className={red.bank()}>
      <div className={red.cannons()}>
        {cannonButtons}
        <span className={red.more()}>…</span>
      </div>
    </div>
  );
}
