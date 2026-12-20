"use client";

import React from "react";
import { filter, map } from "lodash-es";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { topClan, type PalPlacement } from "./pal-math";
import { pal } from "./PairingAltLabs.styles";

interface PalBenchReadoutProps {
  readonly config: PalBenchConfig;
  readonly names: PalNames;
  readonly plan: PalPlacement[];
  readonly count: number;
  readonly last: PalPlacement | null;
  readonly clan: number | null;
  readonly upcoming: PalPlacement[];
}

const PAL_BENCH_READOUT = {
  plainStep: { className: pal.step({ tone: "plain" }) },
  resultStep: { className: pal.step({ tone: "result" }) },
  goldStep: { className: pal.step({ tone: "gold" }) },
} as const;

const listOf = (ps: PalPlacement[]) => map(ps, "seat").join(", ");

type LastSeatedProps = Pick<PalBenchReadoutProps, "config" | "names" | "plan" | "count"> & { readonly last: PalPlacement };

/** Who just sat where, the seat worked out by the formula, and the seats of the same clan so far. */
function LastSeated({ config, names, plan, count, last: { n, m, seat, slot } }: LastSeatedProps) {
  const clan = fill(names.clanTemplate, { n });
  const pow = 2 ** n;
  const placeText = fill(config.placeLine, { pair: fill(names.pairTemplate, { n, m }), seat, slot, clan });
  const formulaText = fill(config.formulaLine, { n, m, pow, odd: 2 * m + 1, seat, code: seat - 1 });
  const seatedKin = filter(plan, (p) => p.n === n && p.order < count);
  const clanText = fill(config.clanLine, { clan, list: listOf(seatedKin), pow });
  return (
    <>
      <div {...PAL_BENCH_READOUT.resultStep}>
        <RichMathText text={placeText} />
      </div>
      <div {...PAL_BENCH_READOUT.goldStep}>
        <RichMathText text={formulaText} />
      </div>
      <div {...PAL_BENCH_READOUT.plainStep}>
        <RichMathText text={clanText} />
      </div>
    </>
  );
}

/** What Atuk Umar says as the canoe fills: who just sat where, the clan's seats so far, the formula, and what comes next. */
export function PalBenchReadout({ config, names, plan, count, last, clan, upcoming }: PalBenchReadoutProps) {
  const clanName = (n: number) => fill(names.clanTemplate, { n });

  const lastBody =
    last === null ? (
      <div {...PAL_BENCH_READOUT.plainStep}>
        <RichMathText text={config.startLine} />
      </div>
    ) : (
      <LastSeated config={config} names={names} plan={plan} count={count} last={last} />
    );
  const nextBody =
    clan !== null ? (
      <div {...PAL_BENCH_READOUT.plainStep}>
        <RichMathText text={fill(config.nextLine, { clan: clanName(clan), list: listOf(upcoming) })} />
      </div>
    ) : (
      <div {...PAL_BENCH_READOUT.resultStep}>
        <RichMathText text={fill(config.doneLine, { total: config.seats, top: topClan(config.seats) })} />
      </div>
    );
  return (
    <div className={pal.steps()}>
      {lastBody}
      {nextBody}
    </div>
  );
}
