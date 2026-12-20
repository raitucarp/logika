"use client";

import React from "react";
import { size } from "lodash-es";
import { P, match } from "ts-pattern";
import type { PairingAlternativeJalurConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { fill } from "./inverse-math-text";
import { injectiveInverse, injectiveSeating, splitSteps, strangerOf } from "./pairing-alternative-math";
import type { JalurMode } from "./pairing-alternative-jalur-motion";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface WhenHalvingSeatInput {
  called: number;
}

interface PairingAlternativeJalurReadoutProps {
  readonly configuration: PairingAlternativeJalurConfiguration;
  readonly names: PairingAlternativeNames;
  readonly mode: JalurMode;
  readonly called: number | null;
}

/** What Atuk Umar reads off the called seat under h (halve until odd) or under j (2s and 3s, or nobody). */
export function PairingAlternativeJalurReadout({
  configuration,
  names,
  mode,
  called,
}: PairingAlternativeJalurReadoutProps) {
  const pairOf = (clanIndex: number, rowerIndex: number) => fill(names.pairTemplate, { n: clanIndex, m: rowerIndex });
  const clanOf = (clanIndex: number) => fill(names.clanTemplate, { n: clanIndex });
  const whenWithoutCalled = () => ({ tone: "plain" as const, text: configuration.idleLine });
  const whenHalvingSeat = ({ called: seat }: WhenHalvingSeatInput) => {
    const { chain, first, second, code } = splitSteps(seat);
    return {
      tone: "result" as const,
      text: fill(configuration.fullLine, {
        seat,
        chain: chain.join(" → "),
        n: first,
        m: second,
        pair: pairOf(first, second),
        clan: clanOf(first),
        code,
      }),
    };
  };
  const whenPrimePowerSeat = ({ called: seat }: WhenHalvingSeatInput) => {
    const rower = injectiveInverse(seat);
    return rower
      ? {
          tone: "result" as const,
          text: fill(configuration.gappyLine, {
            seat,
            n: rower.first,
            m: rower.second,
            pair: pairOf(rower.first, rower.second),
            clan: clanOf(rower.first),
            two: 2 ** rower.first,
            three: 3 ** rower.second,
          }),
        }
      : { tone: "warn" as const, text: fill(configuration.gappyEmptyLine, { seat, stranger: strangerOf(seat) }) };
  };
  const main = match({ mode, called })
    .with({ called: null }, whenWithoutCalled)
    .with({ mode: "h", called: P.number }, whenHalvingSeat)
    .with({ mode: "j", called: P.number }, whenPrimePowerSeat)
    .exhaustive();
  const { held, empty } = injectiveSeating(configuration.seats);
  const summary =
    mode === "h"
      ? fill(configuration.fullSummary, { total: configuration.seats })
      : fill(configuration.gappySummary, {
          total: configuration.seats,
          used: size(held),
          count: size(empty),
          list: empty.join(", "),
        });

  const formulaTex = mode === "h" ? names.formulaTex : names.gappyTex;
  const stepClassName = pairingAlternative.step({ tone: mode === "h" ? "gold" : "warn" });
  return (
    <div className={pairingAlternative.steps()}>
      <FormulaBox className={pairingAlternative.texBox()} tex={formulaTex} />
      <div className={pairingAlternative.step({ tone: main.tone })}>
        <RichMathText text={main.text} />
      </div>
      <div className={stepClassName}>
        <RichMathText text={summary} />
      </div>
    </div>
  );
}
