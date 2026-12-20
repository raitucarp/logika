"use client";

import React from "react";
import { constant, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingAlternativeBenchConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inverse-math-text";
import type { PairingAlternativePlacement } from "./pairing-alternative-math";
import { PairingAlternativeClanMark } from "./PairingAlternativeClanMark";
import { pairingAlternative } from "./PairingAltLabs.styles";

interface PairingAlternativeSeatStripProps {
  readonly configuration: PairingAlternativeBenchConfiguration;
  readonly names: PairingAlternativeNames;
  readonly bySeat: Record<string, PairingAlternativePlacement>;
  readonly count: number;
  /** The clan being seated now, whose next seats are drawn dashed. */
  readonly clan: number | null;
}

const PAIRING_ALTERNATIVE_SEAT_STRIP = {
  clanMark: { size: 14 },
  emptyMark: { className: "h-3.5" },
} as const;

const whenCurrentSeat = () => "current" as const;
const whenSeated = () => "filled" as const;
const whenNextSeat = () => "next" as const;
const otherwiseTone = () => "empty" as const;

/** The jalur seen from above: seats 1, 2, 3, … from the bow; a seated rower shows the mark of their clan. */
export function PairingAlternativeSeatStrip({
  configuration,
  names,
  bySeat,
  count,
  clan,
}: PairingAlternativeSeatStripProps) {
  const renderSeatBox = (seat: number) => {
    const placement = bySeat[String(seat)];
    const isSeated = Boolean(placement) && placement.order < count;
    const isSeatOfClan = () => Boolean(placement) && placement.first === clan;
    const tone = match({ isSeated, p: placement })
      .when(constant(isSeated && placement.order === count - 1), whenCurrentSeat)
      .when(constant(isSeated), whenSeated)
      .when(isSeatOfClan, whenNextSeat)
      .otherwise(otherwiseTone);
    const title = isSeated
      ? `${seat} · ⟨${placement.first}, ${placement.second}⟩ · ${fill(names.clanTemplate, { n: placement.first })}`
      : String(seat);
    const seatMark = isSeated ? (
      <PairingAlternativeClanMark clanIndex={placement.first} {...PAIRING_ALTERNATIVE_SEAT_STRIP.clanMark} />
    ) : (
      <span {...PAIRING_ALTERNATIVE_SEAT_STRIP.emptyMark} />
    );
    return (
      <div key={seat} className={pairingAlternative.seat({ tone })} title={title}>
        <span>{seat}</span>
        {seatMark}
      </div>
    );
  };
  const seatBoxes = map(range(1, configuration.seats + 1), renderSeatBox);
  return (
    <div className={pairingAlternative.river()}>
      <div className={pairingAlternative.hull()}>
        <div className={pairingAlternative.hullHead()}>
          <span>{configuration.bowLabel}</span>
          <span>
            <RichMathText text={configuration.canoeCaption} />
          </span>
        </div>
        <div className={pairingAlternative.seats()}>{seatBoxes}</div>
      </div>
    </div>
  );
}
