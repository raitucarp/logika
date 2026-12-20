"use client";

import React from "react";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { PairingAlternativeSeatStrip } from "./PairingAlternativeSeatStrip";
import { PairingAlternativeSourceArray } from "./PairingAlternativeSourceArray";
import { PairingAlternativeBenchReadout } from "./PairingAlternativeBenchReadout";
import { usePairingAlternativeBench } from "./use-pairing-alternative-bench";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { pairingAlternative } from "./PairingAltLabs.styles";
import type { BenchReadoutsProps, PairingAlternativeBenchCardProps } from "./pairing-alternative-bench-card-types";
import { SeatControls } from "./SeatControls";

/** The array the seats come from, beside what Atuk Umar says. */
function BenchReadouts({ configuration, names, bench, count, last, clan }: BenchReadoutsProps) {
  const litClan = last?.first ?? clan;
  return (
    <div className={pairingAlternative.layout()}>
      <LabelledRow
        className={pairingAlternative.panel()}
        label={configuration.arrayTitle}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <PairingAlternativeSourceArray
          configuration={configuration}
          names={names}
          bySeat={bench.bySeat}
          count={count}
          isCodeMode={bench.isCodeMode}
          lit={litClan}
        />
      </LabelledRow>
      <div className={pairingAlternative.panel()}>
        <PairingAlternativeBenchReadout
          configuration={configuration}
          names={names}
          plan={bench.plan}
          count={count}
          last={last}
          clan={clan}
          upcoming={bench.upcoming}
        />
      </div>
    </div>
  );
}

/**
 * Lab 1 · Atuk Umar seats the jalur. Clan 0 takes every other empty seat from the bow, clan 1 every other
 * seat still empty, and so on; the source's array fills beside the canoe, row n holding the 2ⁿ × odd seats.
 */
export function PairingAlternativeBenchCard({ configuration, names }: PairingAlternativeBenchCardProps) {
  const bench = usePairingAlternativeBench(configuration);
  const { count, total, last, clan } = bench;

  const countLess = () => bench.setCount(count - 1);
  const changeCount = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    bench.setCount(Number(target.value));
  const countMore = () => bench.setCount(count + 1);
  const resetCount = () => bench.setCount(0);

  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <PairingAlternativeSeatStrip
        configuration={configuration}
        names={names}
        bySeat={bench.bySeat}
        count={count}
        clan={clan}
      />
      <div className={pairingAlternative.legend()}>
        <LegendItem
          className={pairingAlternative.legendItem()}
          swatch={pairingAlternative.swatch()}
          label={configuration.nextLegend}
        />
      </div>

      <SeatControls
        bench={bench}
        configuration={configuration}
        countLess={countLess}
        total={total}
        count={count}
        changeCount={changeCount}
        countMore={countMore}
        resetCount={resetCount}
      />
      <FormulaBox className={pairingAlternative.texBox()} tex={names.formulaTex} />

      <BenchReadouts configuration={configuration} names={names} bench={bench} count={count} last={last} clan={clan} />
    </LabCard>
  );
}
