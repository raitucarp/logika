"use client";

import React from "react";
import { size } from "lodash-es";
import { P, match } from "ts-pattern";
import type { PalJalurConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { fill } from "./inv-math";
import { jInverse, jSeating, splitSteps, strangerOf } from "./pal-math";
import type { JalurMode } from "./pal-jalur-motion";
import { pal } from "./PairingAltLabs.styles";

interface PalJalurReadoutProps {
  readonly config: PalJalurConfig;
  readonly names: PalNames;
  readonly mode: JalurMode;
  readonly called: number | null;
}

/** What Atuk Umar reads off the called seat under h (halve until odd) or under j (2s and 3s, or nobody). */
export function PalJalurReadout({ config, names, mode, called }: PalJalurReadoutProps) {
  const pairOf = (n: number, m: number) => fill(names.pairTemplate, { n, m });
  const clanOf = (n: number) => fill(names.clanTemplate, { n });
  const main = match({ mode, called })
    .with({ called: null }, () => ({ tone: "plain" as const, text: config.idleLine }))
    .with({ mode: "h", called: P.number }, ({ called: seat }) => {
      const { chain, n, m, code } = splitSteps(seat);
      return {
        tone: "result" as const,
        text: fill(config.hLine, { seat, chain: chain.join(" → "), n, m, pair: pairOf(n, m), clan: clanOf(n), code }),
      };
    })
    .with({ mode: "j", called: P.number }, ({ called: seat }) => {
      const p = jInverse(seat);
      return p
        ? {
            tone: "result" as const,
            text: fill(config.jLine, { seat, n: p.n, m: p.m, pair: pairOf(p.n, p.m), clan: clanOf(p.n), two: 2 ** p.n, three: 3 ** p.m }),
          }
        : { tone: "warn" as const, text: fill(config.jEmptyLine, { seat, stranger: strangerOf(seat) }) };
    })
    .exhaustive();
  const { held, empty } = jSeating(config.seats);
  const summary =
    mode === "h"
      ? fill(config.hSummary, { total: config.seats })
      : fill(config.jSummary, { total: config.seats, used: size(held), count: size(empty), list: empty.join(", ") });

  const formulaTex = mode === "h" ? names.formulaTex : names.jTex;
  const stepClassName = pal.step({ tone: mode === "h" ? "gold" : "warn" });
  return (
    <div className={pal.steps()}>
      <FormulaBox className={pal.texBox()} tex={formulaTex} />
      <div className={pal.step({ tone: main.tone })}>
        <RichMathText text={main.text} />
      </div>
      <div className={stepClassName}>
        <RichMathText text={summary} />
      </div>
    </div>
  );
}
