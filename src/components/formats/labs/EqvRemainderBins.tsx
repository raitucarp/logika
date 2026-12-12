"use client";

import React from "react";
import { motion } from "framer-motion";
import { get, includes, map, some } from "lodash-es";
import { MathTex } from "@/components/MathTex";
import { remainder } from "./eqv-mod-math";
import { classHex, classTint } from "./eqv-palette";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvRemainderBinsProps {
  bins: number[][];
  n: number;
  binPrefix: string;
  /** Everyday names of the remainders (empty when this n has none). */
  binNames: string[];
  picked: number[];
  onPick: (x: number) => void;
}

/** n bins side by side; every number of the window drops into the bin of its remainder. */
export function EqvRemainderBins({ bins, n, binPrefix, binNames, picked, onPick }: EqvRemainderBinsProps) {
  const litBin = (r: number) => some(picked, (p) => remainder(p, n) === r);

  return (
    <div className={eqv.binGrid()} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      {map(bins, (members, r) => (
        <div key={r} className={eqv.bin()} style={{ borderColor: classHex(r), background: classTint(r, litBin(r) ? 16 : 6) }}>
          <span className={eqv.binHead()} style={{ color: classHex(r) }}>
            {binPrefix} <MathTex tex={`[${r}]_{${n}}`} />
          </span>
          {get(binNames, r) && <span className={eqv.binName()}>{binNames[r]}</span>}
          <div className={eqv.binBody()}>
            {map(members, (x) => (
              <motion.button
                key={x}
                layout
                layoutId={`eqv-num-${x}`}
                type="button"
                onClick={() => onPick(x)}
                className={eqv.number({ picked: includes(picked, x), lit: litBin(r) && !includes(picked, x) })}
              >
                {x}
              </motion.button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
