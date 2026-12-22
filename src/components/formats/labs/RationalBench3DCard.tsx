"use client";

import React from "react";
import { PiStackBold, PiShuffleBold } from "react-icons/pi";
import { map, size } from "lodash-es";
import type { RationalBenchConfiguration, RationalBenchSet } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { RationalBench3D } from "./RationalBench3D";
import { fill } from "./inverse-math-text";
import type { RationalWriters } from "./rational-text";
import { useRationalBench } from "./use-rational-bench";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { rational } from "./RationalsLabs.styles";

const RATIONAL_BENCH_3D_CARD = {
  okStep: { className: rational.step({ tone: "ok" }) },
  goldStep: { className: rational.step({ tone: "gold" }) },
  goldDot: { className: rational.dot({ kind: "gold" }) },
  trayDot: { className: rational.dot({ kind: "tray" }) },
} as const;

interface RationalBench3DCardProps {
  readonly configuration: RationalBenchConfiguration;
  readonly writers: RationalWriters;
}

/**
 * Lab 3 · the tea bench in 3D. Every glass holds a blend ⟨daun, air⟩ and its colour depth is the ratio, so
 * equally strong blends look the same; grouping sets each class on one tray, the trays ordered from the
 * weakest blend to the strongest.
 */
export function RationalBench3DCard({ configuration, writers }: RationalBench3DCardProps) {
  const bench = useRationalBench(configuration, writers);
  const { layout } = bench;
  const renderSet = ({ id, label }: RationalBenchSet) => {
    const chooseThisSet = () => bench.chooseSet(id);
    const setButtonClassName = lab.toggle({ active: id === bench.set?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisSet} className={setButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const setButtons = map(configuration.sets, renderSet);
  const setNote = bench.set ? <RichLine className={rational.note()} text={bench.set.note} /> : null;
  const sortIcon = bench.isSorted ? (
    <PiShuffleBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiStackBold className={LAB_LOOKS.leadingIcon} />
  );
  const sortLabel = bench.isSorted ? configuration.unsortLabel : configuration.sortLabel;
  const benchView = { isSorted: bench.isSorted, picked: bench.picked };
  const idleNote =
    bench.pickedLine === null && !bench.isSorted ? (
      <RichLine className={rational.step()} text={configuration.idleLine} />
    ) : null;
  const sortedNote = bench.isSorted ? (
    <RichLine
      className={RATIONAL_BENCH_3D_CARD.okStep.className}
      text={fill(configuration.sortedLine, { n: size(layout.spots), k: size(layout.trays) })}
    />
  ) : null;
  const pickedNote =
    bench.pickedLine !== null ? (
      <RichLine className={RATIONAL_BENCH_3D_CARD.goldStep.className} text={bench.pickedLine} />
    ) : null;
  const orderNote = bench.isSorted ? <RichLine className={rational.note()} text={configuration.orderNote} /> : null;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={rational.row()} label={configuration.setsLabel}>
        {setButtons}
      </LabelledRow>
      {setNote}

      <div className={rational.row()}>
        <button type={BUTTON_TYPE} onClick={bench.toggleSort} className={lab.toggle({ active: !bench.isSorted })}>
          {sortIcon}
          {sortLabel}
        </button>
      </div>

      <RationalBench3D
        specification={bench.specification}
        view={benchView}
        hint={configuration.stageHint}
        tag={bench.tag}
        onPick={bench.pick}
      />

      <div className={rational.legend()}>
        <LegendItem
          className={rational.legendItem()}
          swatch={RATIONAL_BENCH_3D_CARD.goldDot.className}
          label={configuration.legendGlass}
        />
        <LegendItem
          className={rational.legendItem()}
          swatch={RATIONAL_BENCH_3D_CARD.trayDot.className}
          label={configuration.legendTray}
        />
      </div>

      <div className={rational.panel()}>
        {idleNote}
        {sortedNote}
        {pickedNote}
        {orderNote}
      </div>
    </LabCard>
  );
}
