"use client";

import React from "react";
import { motion } from "framer-motion";
import { get, includes, map, some } from "lodash-es";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { remainder } from "./eqv-mod-math";
import { classHex, classTint } from "./eqv-palette";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvRemainderBinsProps {
  readonly bins: number[][];
  readonly n: number;
  readonly binPrefix: string;
  /** Everyday names of the remainders (empty when this n has none). */
  readonly binNames: string[];
  readonly picked: number[];
  readonly onPick: (x: number) => void;
}

const EQV_REMAINDER_BINS_NUMBER_CHIP = { layout: true, type: BUTTON_TYPE } as const;

/** n bins side by side; every number of the window drops into the bin of its remainder. */
export function EqvRemainderBins({ bins, n, binPrefix, binNames, picked, onPick }: EqvRemainderBinsProps) {
  const litBin = (r: number) => some(picked, (p) => remainder(p, n) === r);

  const gridStyle: React.CSSProperties = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const binColumns = map(bins, (members, r) => {
    const binStyle: React.CSSProperties = { borderColor: classHex(r), background: classTint(r, litBin(r) ? 16 : 6) };
    const labelStyle: React.CSSProperties = { color: classHex(r) };
    const binNameTag = get(binNames, r) ? <span className={eqv.binName()}>{binNames[r]}</span> : null;
    const numberButtons = map(members, (x) => {
      const pickNumber = () => onPick(x);
      const numberChipLayoutId = `eqv-num-${x}`;
      return (
        <motion.button
          key={x}
          {...EQV_REMAINDER_BINS_NUMBER_CHIP}
          layoutId={numberChipLayoutId}
          onClick={pickNumber}
          className={eqv.number({ picked: includes(picked, x), lit: litBin(r) && !includes(picked, x) })}
        >
          {x}
        </motion.button>
      );
    });
    const remainderClassTex = `[${r}]_{${n}}`;
    return (
      <div key={r} className={eqv.bin()} style={binStyle}>
        <span className={eqv.binHead()} style={labelStyle}>
          {binPrefix} <MathTex tex={remainderClassTex} />
        </span>
        {binNameTag}
        <div className={eqv.binBody()}>{numberButtons}</div>
      </div>
    );
  });
  return (
    <div className={eqv.binGrid()} style={gridStyle}>
      {binColumns}
    </div>
  );
}
