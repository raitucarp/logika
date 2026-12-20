"use client";

import React from "react";
import { Layers, Shuffle } from "lucide-react";
import { map, size } from "lodash-es";
import type { RatBenchConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RatBench3D } from "./RatBench3D";
import { fill } from "./inv-math";
import type { RatWriters } from "./rat-text";
import { useRatBench } from "./use-rat-bench";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

const RAT_BENCH3_D_CARD = {
  okStep: { className: rat.step({ tone: "ok" }) },
  goldStep: { className: rat.step({ tone: "gold" }) },
  goldDot: { className: rat.dot({ kind: "gold" }) },
  trayDot: { className: rat.dot({ kind: "tray" }) },
} as const;

/**
 * Lab 3 · the tea bench in 3D. Every glass holds a blend ⟨daun, air⟩ and its colour depth is the ratio, so
 * equally strong blends look the same; grouping sets each class on one tray, the trays ordered from the
 * weakest blend to the strongest.
 */
export function RatBench3DCard({ config, w }: { readonly config: RatBenchConfig; readonly w: RatWriters }) {
  const bench = useRatBench(config, w);
  const { layout } = bench;

  const setButtons = map(config.sets, ({ id, label }) => {
    const chooseThisSet = () => bench.chooseSet(id);
    const setButtonClassName = lab.toggle({ active: id === bench.set?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisSet} className={setButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const setNote = bench.set ? <RichLine className={rat.note()} text={bench.set.note} /> : null;
  const sortIcon = bench.isSorted ? <Shuffle className={LAB_LOOKS.leadingIcon} /> : <Layers className={LAB_LOOKS.leadingIcon} />;
  const sortLabel = bench.isSorted ? config.unsortLabel : config.sortLabel;
  const benchView = { isSorted: bench.isSorted, picked: bench.picked };
  const idleNote = bench.pickedLine === null && !bench.isSorted ? <RichLine className={rat.step()} text={config.idleLine} /> : null;
  const sortedNote = bench.isSorted ? (
    <RichLine
      className={RAT_BENCH3_D_CARD.okStep.className}
      text={fill(config.sortedLine, { n: size(layout.spots), k: size(layout.trays) })}
    />
  ) : null;
  const pickedNote =
    bench.pickedLine !== null ? <RichLine className={RAT_BENCH3_D_CARD.goldStep.className} text={bench.pickedLine} /> : null;
  const orderNote = bench.isSorted ? <RichLine className={rat.note()} text={config.orderNote} /> : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={rat.row()} label={config.setsLabel}>
        {setButtons}
      </LabelledRow>
      {setNote}

      <div className={rat.row()}>
        <button type={BUTTON_TYPE} onClick={bench.toggleSort} className={lab.toggle({ active: !bench.isSorted })}>
          {sortIcon}
          {sortLabel}
        </button>
      </div>

      <RatBench3D spec={bench.spec} view={benchView} hint={config.stageHint} tag={bench.tag} onPick={bench.pick} />

      <div className={rat.legend()}>
        <LegendItem className={rat.legendItem()} swatch={RAT_BENCH3_D_CARD.goldDot.className} label={config.legendGlass} />
        <LegendItem className={rat.legendItem()} swatch={RAT_BENCH3_D_CARD.trayDot.className} label={config.legendTray} />
      </div>

      <div className={rat.panel()}>
        {idleNote}
        {sortedNote}
        {pickedNote}
        {orderNote}
      </div>
    </LabCard>
  );
}
