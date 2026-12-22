"use client";

import React from "react";
import { PiArrowDownBold, PiArrowUpBold, PiMagnifyingGlassPlusBold, PiMagnifyingGlassMinusBold } from "react-icons/pi";
import type { CutGaugeConfiguration } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import type { useCutGauge } from "./use-cut-gauge";
import { aboveNotch, squareCheck } from "./cut-gauge-math";
import { fractionOrDash } from "./cut-check-lines";
import { fill } from "./inverse-math-text";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

const GAUGE_NOTES = {
  waterStep: { className: cut.step({ tone: "water" }) },
  goldStep: { className: cut.step({ tone: "gold" }) },
} as const;

interface GaugeButtonsProps {
  readonly gauge: ReturnType<typeof useCutGauge>;
  readonly configuration: CutGaugeConfiguration;
  readonly zoomOut: () => void;
  readonly zoomIn: () => void;
}

/** Let the water fall or rise, and zoom the gauge in or out. */
export function GaugeButtons({ gauge, configuration, zoomOut, zoomIn }: GaugeButtonsProps) {
  const isWidest = gauge.zoomIndex === 0;
  return (
    <div className={cut.row()}>
      <LabAction
        icon={PiArrowDownBold}
        label={configuration.fallLabel}
        onClick={gauge.fall}
        disabled={!gauge.canFall}
      />
      <LabAction icon={PiArrowUpBold} label={configuration.riseLabel} onClick={gauge.rise} disabled={!gauge.canRise} />
      <LabAction
        icon={PiMagnifyingGlassMinusBold}
        label={configuration.zoomOutLabel}
        onClick={zoomOut}
        disabled={isWidest}
      />
      <LabAction
        icon={PiMagnifyingGlassPlusBold}
        label={configuration.zoomInLabel}
        onClick={zoomIn}
        disabled={gauge.isDeepest}
        className={lab.toggle({ active: !gauge.isDeepest })}
      />
    </div>
  );
}

interface GaugeNotesProps {
  readonly gauge: ReturnType<typeof useCutGauge>;
  readonly configuration: CutGaugeConfiguration;
  /** What is said about the picked notch. */
  readonly tag: string | null;
  readonly isWet: boolean;
}

/** The highest submerged notch, the picked notch, and what zooming further would show. */
export function GaugeNotes({ gauge, configuration, tag, isWet }: GaugeNotesProps) {
  const length = gauge.texts.length;
  const topText = gauge.top >= 0 && gauge.top < length ? gauge.texts[gauge.top] : null;
  const above = topText !== null ? aboveNotch(gauge.topNotch, gauge.win.denominator, gauge.level) : null;
  const square = gauge.pickedFraction ? squareCheck(gauge.pickedFraction, gauge.level) : null;
  const topNote =
    topText !== null ? (
      <RichLine
        className={GAUGE_NOTES.waterStep.className}
        text={fill(configuration.highestLine, { q: topText, between: fractionOrDash(above), level: gauge.levelText })}
      />
    ) : (
      <RichLine className={cut.step()} text={configuration.idleLine} />
    );
  const onLineText = fill(configuration.onLineLine, { q: gauge.texts[gauge.top + 1] ?? "", level: gauge.levelText });
  const onLineNote =
    gauge.isOnLine && gauge.top + 1 < length ? (
      <RichLine className={GAUGE_NOTES.goldStep.className} text={onLineText} />
    ) : null;
  const pickedClassName = cut.step({ tone: isWet ? "water" : "plain" });
  const squareNote = square ? (
    <>
      {" "}
      <RichMathText
        text={fill(configuration.squareLine, {
          q: fractionOrDash(gauge.pickedFraction),
          qq: fractionOrDash(square.square),
          n: square.radicand,
          rel: square.relation,
        })}
      />
    </>
  ) : null;
  const pickedNote = tag ? (
    <p className={pickedClassName}>
      <RichMathText text={tag} />
      {squareNote}
    </p>
  ) : null;
  const deepestNote = gauge.isDeepest ? <RichLine className={cut.note()} text={configuration.deepestNote} /> : null;
  return (
    <>
      {topNote}
      {onLineNote}
      {pickedNote}
      {deepestNote}
    </>
  );
}
