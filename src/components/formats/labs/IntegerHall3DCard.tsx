"use client";

import React, { useMemo } from "react";
import { PiArchiveBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import type { IntegerHallConfiguration } from "@/data/schema/integers-lab";
import { LabAction } from "./LabAction";
import { LabLegend } from "./LabLegend";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { pairText } from "./integer-math";
import { IntegerHall3D } from "./IntegerHall3D";
import { ZigStepper } from "./ZigStepper";
import { useIntegerHall } from "./use-integer-hall";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { integer } from "./IntegersLabs.styles";

const INTEGER_HALL_3D_CARD = {
  goldStep: { className: integer.step({ tone: "gold" }) },
  okVerdict: { className: integer.verdict({ ok: true }) },
  inSwatch: { className: integer.swatch({ kind: "in" }) },
  outSwatch: { className: integer.swatch({ kind: "out" }) },
  boxSwatch: { className: integer.swatch({ kind: "box" }) },
} as const;

interface IntegerHall3DCardProps {
  readonly configuration: IntegerHallConfiguration;
}

/**
 * Lab 3 · the auction hall in 3D: Wahyu lays each boat's slip on the table, its crates in and out stacked beside
 * it; "file" sends the slip flying into Mbah Sumi's box for its balance. Boxes fill with slips that look nothing
 * alike yet share a balance; click a box to read them. The steppers write a slip of your own.
 */
export function IntegerHall3DCard({ configuration }: IntegerHall3DCardProps) {
  const state = useIntegerHall(configuration);
  const words = useMemo(
    () => ({
      stageIn: configuration.stageIn,
      stageOut: configuration.stageOut,
      sumi: configuration.stageSumi,
      wahyu: configuration.stageWahyu,
    }),
    [configuration.stageIn, configuration.stageOut, configuration.stageSumi, configuration.stageWahyu]
  );

  const changeIn = (amount: number) => state.setField("masuk", amount);
  const changeOut = (amount: number) => state.setField("keluar", amount);
  const filedNote = state.filedLine ? (
    <RichLine className={INTEGER_HALL_3D_CARD.goldStep.className} text={state.filedLine} />
  ) : null;
  const pickedNote = state.pickedLine ? (
    <RichLine className={INTEGER_HALL_3D_CARD.okVerdict.className} text={state.pickedLine} />
  ) : null;
  const doneNote = state.isDone ? <RichLine className={integer.note()} text={configuration.doneLine} /> : null;
  const legendEntries = [
    { swatch: INTEGER_HALL_3D_CARD.inSwatch.className, label: configuration.legendIn },
    { swatch: INTEGER_HALL_3D_CARD.outSwatch.className, label: configuration.legendOut },
    { swatch: INTEGER_HALL_3D_CARD.boxSwatch.className, label: configuration.legendBox },
  ];
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={integer.row()}>
        <ZigStepper
          label={configuration.masukLabel}
          value={state.current.masuk}
          max={configuration.max}
          onChange={changeIn}
        />
        <ZigStepper
          label={configuration.keluarLabel}
          value={state.current.keluar}
          max={configuration.max}
          onChange={changeOut}
        />
        <LabAction
          icon={PiArchiveBold}
          label={configuration.fileLabel}
          onClick={state.file}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={state.reset} />
      </div>

      <IntegerHall3D
        max={configuration.max}
        words={words}
        view={state.view}
        hint={configuration.stageHint}
        onPick={state.pick}
      />

      <LabLegend entries={legendEntries} className={integer.legend()} itemClassName={integer.legendItem()} />

      <div className={integer.panel()}>
        <RichLine
          className={integer.step()}
          text={fill(configuration.tableLine, { boat: state.current.boat, pair: pairText(state.current) })}
        />
        {filedNote}
        {pickedNote}
        {doneNote}
      </div>
    </LabCard>
  );
}
