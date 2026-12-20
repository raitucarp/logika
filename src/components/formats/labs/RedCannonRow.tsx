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
  readonly onPick: (cannonNumber: number) => void;
}

/** The row of numbered log cannons on the bank: cannon n puffs light and smoke iff s(n) = 1; the bit sits under its number. */
export function RedCannonRow({ bits, cannonWord, picked, onPick }: RedCannonRowProps) {
  const renderCannonButton = (bit: Bit, index: number) => {
    const cannonNumber = index + 1;
    const isOn = bit === 1;
    const pickCannon = () => onPick(cannonNumber);
    const logClassName = red.log({ tone: isOn ? "fire" : "silent", picked: picked === cannonNumber });
    const bitClassName = red.bit({ tone: isOn ? "one" : "zero" });
    const cannonAriaLabel = `${cannonWord} ${cannonNumber}`;
    return (
      <button
        key={cannonNumber}
        type={BUTTON_TYPE}
        aria-label={cannonAriaLabel}
        aria-pressed={isOn}
        onClick={pickCannon}
        className={red.cannonColumn()}
      >
        <span className={red.puff({ on: isOn })} />
        <span className={logClassName} />
        <span className={red.number({ on: isOn })}>{cannonNumber}</span>
        <span className={bitClassName}>{bit}</span>
      </button>
    );
  };
  const cannonButtons = map(bits, renderCannonButton);
  return (
    <div className={red.bank()}>
      <div className={red.cannons()}>
        {cannonButtons}
        <span className={red.more()}>…</span>
      </div>
    </div>
  );
}
