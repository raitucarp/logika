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
  readonly config: PalBenchConfig;
  readonly names: PalNames;
  readonly bySeat: Record<string, PalPlacement>;
  readonly count: number;
  /** The clan being seated now, whose next seats are drawn dashed. */
  readonly clan: number | null;
}

const PAL_SEAT_STRIP = {
  clanMark: { size: 14 },
  emptyMark: { className: "h-3.5" },
} as const;

/** The jalur seen from above: seats 1, 2, 3, … from the bow; a seated rower shows the mark of their clan. */
export function PalSeatStrip({ config, names, bySeat, count, clan }: PalSeatStripProps) {
  const seatBoxes = map(range(1, config.seats + 1), (seat) => {
    const p = bySeat[String(seat)];
    const isSeated = Boolean(p) && p.order < count;
    const tone = match({ isSeated, p })
      .when(
        () => isSeated && p.order === count - 1,
        () => "current" as const,
      )
      .when(
        () => isSeated,
        () => "filled" as const,
      )
      .when(
        () => Boolean(p) && p.n === clan,
        () => "next" as const,
      )
      .otherwise(() => "empty" as const);
    const title = isSeated ? `${seat} · ⟨${p.n}, ${p.m}⟩ · ${fill(names.clanTemplate, { n: p.n })}` : String(seat);
    const seatMark = isSeated ? <PalClanMark n={p.n} {...PAL_SEAT_STRIP.clanMark} /> : <span {...PAL_SEAT_STRIP.emptyMark} />;
    return (
      <div key={seat} className={pal.seat({ tone })} title={title}>
        <span>{seat}</span>
        {seatMark}
      </div>
    );
  });
  return (
    <div className={pal.river()}>
      <div className={pal.hull()}>
        <div className={pal.hullHead()}>
          <span>{config.bowLabel}</span>
          <span>
            <RichMathText text={config.canoeCaption} />
          </span>
        </div>
        <div className={pal.seats()}>{seatBoxes}</div>
      </div>
    </div>
  );
}
