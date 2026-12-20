"use client";

import React from "react";
import { filter, map } from "lodash-es";
import type { PairingAlternativeBenchConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inverse-math-text";
import { topClan, type PairingAlternativePlacement } from "./pairing-alternative-math";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface PairingAlternativeBenchReadoutProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly names: PairingAlternativeNames;
  readonly plan: PairingAlternativePlacement[];
  readonly count: number;
  readonly last: PairingAlternativePlacement | null;
  readonly clan: number | null;
  readonly upcoming: PairingAlternativePlacement[];
}

const PAIRING_ALTERNATIVE_BENCH_READOUT = {
  plainStep: { className: pairingAlternative.step({ tone: "plain" }) },
  resultStep: { className: pairingAlternative.step({ tone: "result" }) },
  goldStep: { className: pairingAlternative.step({ tone: "gold" }) },
} as const;

const listOf = (placements: PairingAlternativePlacement[]) => map(placements, "seat").join(", ");

type LastSeatedProps = Pick<PairingAlternativeBenchReadoutProps, "configuration" | "names" | "plan" | "count"> & {
  readonly last: PairingAlternativePlacement;
};

/** Who just sat where, the seat worked out by the formula, and the seats of the same clan so far. */
function LastSeated({ configuration, names, plan, count, last: { first, second, seat, slot } }: LastSeatedProps) {
  const clan = fill(names.clanTemplate, { n: first });
  const power = 2 ** first;
  const placeText = fill(configuration.placeLine, {
    pair: fill(names.pairTemplate, { n: first, m: second }),
    seat,
    slot,
    clan,
  });
  const formulaText = fill(configuration.formulaLine, {
    n: first,
    m: second,
    pow: power,
    odd: 2 * second + 1,
    seat,
    code: seat - 1,
  });
  const isFirstAndOrderBelowCount = (placement: PairingAlternativePlacement) =>
    placement.first === first && placement.order < count;
  const seatedKin = filter(plan, isFirstAndOrderBelowCount);
  const clanText = fill(configuration.clanLine, { clan, list: listOf(seatedKin), pow: power });
  return (
    <>
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.resultStep}>
        <RichMathText text={placeText} />
      </div>
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.goldStep}>
        <RichMathText text={formulaText} />
      </div>
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.plainStep}>
        <RichMathText text={clanText} />
      </div>
    </>
  );
}

/** What Atuk Umar says as the canoe fills: who just sat where, the clan's seats so far, the formula, and what comes next. */
export function PairingAlternativeBenchReadout({
  configuration,
  names,
  plan,
  count,
  last,
  clan,
  upcoming,
}: PairingAlternativeBenchReadoutProps) {
  const clanName = (clanIndex: number) => fill(names.clanTemplate, { n: clanIndex });

  const lastBody =
    last === null ? (
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.plainStep}>
        <RichMathText text={configuration.startLine} />
      </div>
    ) : (
      <LastSeated configuration={configuration} names={names} plan={plan} count={count} last={last} />
    );
  const nextBody =
    clan !== null ? (
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.plainStep}>
        <RichMathText text={fill(configuration.nextLine, { clan: clanName(clan), list: listOf(upcoming) })} />
      </div>
    ) : (
      <div {...PAIRING_ALTERNATIVE_BENCH_READOUT.resultStep}>
        <RichMathText
          text={fill(configuration.doneLine, { total: configuration.seats, top: topClan(configuration.seats) })}
        />
      </div>
    );
  return (
    <div className={pairingAlternative.steps()}>
      {lastBody}
      {nextBody}
    </div>
  );
}
