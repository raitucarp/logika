"use client";

import React from "react";
import { first, last } from "lodash-es";
import { match } from "ts-pattern";
import type { RlnGapConfig } from "@/data/schema/real-line-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { decimalText, fracSlots, fracText, rulerWindow, sideOf, type Frac } from "./rln-gap-math";
import { fill } from "./rln-math";
import { rln } from "./RealLineLabs.styles";

interface RlnGapReadoutProps {
  readonly config: RlnGapConfig;
  readonly cand: Frac | null;
  readonly next: Frac | null;
  readonly steps: number;
  readonly zoom: number;
}

/** Which side the proposal lies on (exactly, by p² against 2q²), the better fraction Ne' Lai's shave finds, and the window. */
export function RlnGapReadout({ config, cand, next, steps, zoom }: RlnGapReadoutProps) {
  const win = rulerWindow(zoom);
  const at = (t?: { readonly n: number; readonly digits: number }) => (t ? decimalText(t.n, t.digits, config.decimalMark) : "");
  const windowSlots = { lo: at(first(win.ticks)), hi: at(last(win.ticks)), step: decimalText(1, zoom + 1, config.decimalMark) };
  const side = cand ? sideOf(cand) : null;
  const sideLine = match(side)
    .with("negative", () => config.negativeLine)
    .with("inside", () => config.insideLine)
    .with("bound", () => config.boundLine)
    .otherwise(() => "");
  const betterLine = side === "bound" ? config.smallerLine : config.biggerLine;

  const sideClassName = rln.step({ tone: side === "bound" ? "bound" : "inside" });
  const sideNote = cand ? <RichLine className={sideClassName} text={fill(sideLine, fracSlots(cand))} /> : null;
  const betterClassName = rln.step({ tone: side === "bound" ? "bound" : "inside" });
  const betterNote =
    cand && next ? <RichLine className={betterClassName} text={fill(betterLine, { ...fracSlots(next), prev: fracText(cand) })} /> : null;
  const countNote = steps > 0 ? <RichLine className={rln.step()} text={fill(config.countLine, { k: steps })} /> : null;
  const maxNote = steps >= config.maxSteps ? <RichLine className={rln.note()} text={config.maxStepsNote} /> : null;
  return (
    <div className={rln.panel()}>
      {sideNote}
      {betterNote}
      {countNote}
      {maxNote}
      <p className={rln.note()}>
        <RichMathText text={config.neverEqual} />
        <br />
        <RichMathText text={config.ruleNote} />
      </p>
      <RichLine className={rln.note()} text={fill(config.windowLine, windowSlots)} />
      <RichLine className={rln.verdict()} text={config.verdict} />
    </div>
  );
}
