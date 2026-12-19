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

/** What Atuk Umar says as the canoe fills: who just sat where, the clan's seats so far, the formula, and what comes next. */
export function PalBenchReadout({ config, names, plan, count, last, clan, upcoming }: PalBenchReadoutProps) {
  const clanName = (n: number) => fill(names.clanTemplate, { n });
  const listOf = (ps: PalPlacement[]) => map(ps, "seat").join(", ");

  const lastBody = last === null ? (
    <div className={pal.step({ tone: "plain" })}><RichMathText text={config.startLine} /></div>
  ) : (
    <>
      <div className={pal.step({ tone: "result" })}>
        <RichMathText text={fill(config.placeLine, { pair: fill(names.pairTemplate, { n: last.n, m: last.m }), seat: last.seat, slot: last.slot, clan: clanName(last.n) })} />
      </div>
      <div className={pal.step({ tone: "gold" })}>
        <RichMathText
          text={fill(config.formulaLine, { n: last.n, m: last.m, pow: 2 ** last.n, odd: 2 * last.m + 1, seat: last.seat, code: last.seat - 1 })}
        />
      </div>
      <div className={pal.step({ tone: "plain" })}>
        <RichMathText
          text={fill(config.clanLine, { clan: clanName(last.n), list: listOf(filter(plan, ({ n, order }) => n === last.n && order < count)), pow: 2 ** last.n })}
        />
      </div>
    </>
  );
  const nextBody = clan !== null ? (
    <div className={pal.step({ tone: "plain" })}>
      <RichMathText text={fill(config.nextLine, { clan: clanName(clan), list: listOf(upcoming) })} />
    </div>
  ) : (
    <div className={pal.step({ tone: "result" })}>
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
