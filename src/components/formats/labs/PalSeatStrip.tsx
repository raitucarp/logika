"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PalBenchConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import type { PalPlacement } from "./pal-math";
import { PalClanMark } from "./PalClanMark";
import { pal } from "./PairingAltLabs.styles";

interface PalSeatStripProps {
  config: PalBenchConfig;
  names: PalNames;
  bySeat: Record<string, PalPlacement>;
  count: number;
  /** The clan being seated now, whose next seats are drawn dashed. */
  clan: number | null;
}

/** The jalur seen from above: seats 1, 2, 3, … from the bow; a seated rower shows the mark of their clan. */
export function PalSeatStrip({ config, names, bySeat, count, clan }: PalSeatStripProps) {
  return (
    <div className={pal.river()}>
      <div className={pal.hull()}>
        <div className={pal.hullHead()}>
          <span>{config.bowLabel}</span>
          <span><RichMathText text={config.canoeCaption} /></span>
        </div>
        <div className={pal.seats()}>
          {map(range(1, config.seats + 1), (seat) => {
            const p = bySeat[String(seat)];
            const seated = Boolean(p) && p.order < count;
            const tone = match({ seated, p })
              .when(() => seated && p.order === count - 1, () => "current" as const)
              .when(() => seated, () => "filled" as const)
              .when(() => Boolean(p) && p.n === clan, () => "next" as const)
              .otherwise(() => "empty" as const);
            const title = seated ? `${seat} · ⟨${p.n}, ${p.m}⟩ · ${fill(names.clanTemplate, { n: p.n })}` : String(seat);
            return (
              <div key={seat} className={pal.seat({ tone })} title={title}>
                <span>{seat}</span>
                {seated ? <PalClanMark n={p.n} size={14} /> : <span className="h-3.5" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
