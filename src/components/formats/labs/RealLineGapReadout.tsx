"use client";

import React from "react";
import { constant, first, last } from "lodash-es";
import { match } from "ts-pattern";
import type { RealLineGapConfiguration } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { decimalText, fractionSlots, fractionText, rulerWindow, sideOf, type Fraction } from "./real-line-gap-math";
import { fill } from "./real-line-math";
import { realLine } from "./RealLineLabs.styles";

interface RealLineGapReadoutProps {
  readonly configuration: RealLineGapConfiguration;
  readonly candidate: Fraction | null;
  readonly next: Fraction | null;
  readonly steps: number;
  readonly zoom: number;
}

interface Tick {
  readonly numerator: number;
  readonly digits: number;
}

/** Which side the proposal lies on (exactly, by p² against 2q²), the better fraction Ne' Lai's shave finds, and the window. */
export function RealLineGapReadout({ configuration, candidate, next, steps, zoom }: RealLineGapReadoutProps) {
  const win = rulerWindow(zoom);
  const at = (tick?: Tick) => (tick ? decimalText(tick.numerator, tick.digits, configuration.decimalMark) : "");
  const windowSlots = {
    lo: at(first(win.ticks)),
    hi: at(last(win.ticks)),
    step: decimalText(1, zoom + 1, configuration.decimalMark),
  };
  const side = candidate ? sideOf(candidate) : null;
  const sideLine = match(side)
    .with("negative", constant(configuration.negativeLine))
    .with("inside", constant(configuration.insideLine))
    .with("bound", constant(configuration.boundLine))
    .otherwise(constant(""));
  const betterLine = side === "bound" ? configuration.smallerLine : configuration.biggerLine;

  const sideClassName = realLine.step({ tone: side === "bound" ? "bound" : "inside" });
  const sideNote = candidate ? (
    <RichLine className={sideClassName} text={fill(sideLine, fractionSlots(candidate))} />
  ) : null;
  const betterClassName = realLine.step({ tone: side === "bound" ? "bound" : "inside" });
  const betterNote =
    candidate && next ? (
      <RichLine
        className={betterClassName}
        text={fill(betterLine, { ...fractionSlots(next), prev: fractionText(candidate) })}
      />
    ) : null;
  const countNote =
    steps > 0 ? <RichLine className={realLine.step()} text={fill(configuration.countLine, { k: steps })} /> : null;
  const maxNote =
    steps >= configuration.maxSteps ? <RichLine className={realLine.note()} text={configuration.maxStepsNote} /> : null;
  return (
    <div className={realLine.panel()}>
      {sideNote}
      {betterNote}
      {countNote}
      {maxNote}
      <p className={realLine.note()}>
        <RichMathText text={configuration.neverEqual} />
        <br />
        <RichMathText text={configuration.ruleNote} />
      </p>
      <RichLine className={realLine.note()} text={fill(configuration.windowLine, windowSlots)} />
      <RichLine className={realLine.verdict()} text={configuration.verdict} />
    </div>
  );
}
