"use client";

import React from "react";
import { motion } from "framer-motion";
import { get, includes, map, some } from "lodash-es";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { remainder } from "./equivalence-modulo-math";
import { classHex, classTint } from "./equivalence-palette";
import { equivalence } from "./EquivalenceLabs.styles";

interface EquivalenceRemainderBinsProps {
  readonly bins: number[][];
  readonly divisor: number;
  readonly binPrefix: string;
  /** Everyday names of the remainders (empty when this n has none). */
  readonly binNames: string[];
  readonly picked: number[];
  readonly onPick: (x: number) => void;
}

const EQUIVALENCE_REMAINDER_BINS_NUMBER_CHIP = { layout: true, type: BUTTON_TYPE } as const;

/** n bins side by side; every number of the window drops into the bin of its remainder. */
export function EquivalenceRemainderBins({
  bins,
  divisor,
  binPrefix,
  binNames,
  picked,
  onPick,
}: EquivalenceRemainderBinsProps) {
  const litBin = (binIndex: number) => {
    const isRemainderOfBinIndex = (pickedNumber: number) => remainder(pickedNumber, divisor) === binIndex;
    return some(picked, isRemainderOfBinIndex);
  };

  const gridStyle: React.CSSProperties = { gridTemplateColumns: `repeat(${divisor}, minmax(0, 1fr))` };
  const renderBinColumn = (members: number[], index: number) => {
    const binStyle: React.CSSProperties = {
      borderColor: classHex(index),
      background: classTint(index, litBin(index) ? 16 : 6),
    };
    const labelStyle: React.CSSProperties = { color: classHex(index) };
    const binNameTag = get(binNames, index) ? <span className={equivalence.binName()}>{binNames[index]}</span> : null;
    const renderNumberButton = (x: number) => {
      const pickNumber = () => onPick(x);
      const numberChipLayoutId = `eqv-num-${x}`;
      return (
        <motion.button
          key={x}
          {...EQUIVALENCE_REMAINDER_BINS_NUMBER_CHIP}
          layoutId={numberChipLayoutId}
          onClick={pickNumber}
          className={equivalence.number({ picked: includes(picked, x), lit: litBin(index) && !includes(picked, x) })}
        >
          {x}
        </motion.button>
      );
    };
    const numberButtons = map(members, renderNumberButton);
    const remainderClassTex = `[${index}]_{${divisor}}`;
    return (
      <div key={index} className={equivalence.bin()} style={binStyle}>
        <span className={equivalence.binHead()} style={labelStyle}>
          {binPrefix} <MathTex tex={remainderClassTex} />
        </span>
        {binNameTag}
        <div className={equivalence.binBody()}>{numberButtons}</div>
      </div>
    );
  };
  const binColumns = map(bins, renderBinColumn);
  return (
    <div className={equivalence.binGrid()} style={gridStyle}>
      {binColumns}
    </div>
  );
}
