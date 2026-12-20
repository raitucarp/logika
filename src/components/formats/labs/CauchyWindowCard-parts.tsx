"use client";

import React from "react";
import { constant, map, slice } from "lodash-es";
import { match } from "ts-pattern";
import type { CauchyWindowConfiguration, CauchySequencePreset } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { CauchyChart } from "./CauchyChart";
import { showRational } from "./cauchy-rational";
import { fill } from "./inverse-math-text";
import { useCauchyWindow } from "./use-cauchy-window";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { cauchy } from "./CauchyLabs.styles";
import type { CauchyWindowResult } from "./cauchy-window";
import type { Rational } from "./cauchy-rational";

const TERM_CHIPS = 8;

const CAUCHY_WINDOW_CARD = {
  goldStep: { className: cauchy.step({ tone: "gold" }) },
  chart: { height: 260 },
  termSwatch: { className: cauchy.swatch({ kind: "term" }) },
  bandSwatch: { className: cauchy.swatch({ kind: "band" }) },
  pairSwatch: { className: cauchy.swatch({ kind: "pair" }) },
} as const;

interface WindowReadoutProps {
  readonly state: ReturnType<typeof useCauchyWindow>;
  readonly configuration: CauchyWindowConfiguration;
  readonly mark: string;
  readonly slots: ReturnType<typeof useCauchyWindow>["slots"];
  readonly result: CauchyWindowResult;
  readonly preset: CauchySequencePreset;
}

/** What happens beyond ℓ, and whether the sequence is Cauchy. */
export function WindowReadout({ state, configuration, mark, slots, result, preset }: WindowReadoutProps) {
  const whenInside = () => ({ tone: "ok" as const, line: configuration.insideLine, why: preset.why });
  const whenBroken = () => ({ tone: "warn" as const, line: configuration.brokenLine, why: undefined });
  const whenBeyond = () => ({ tone: "warn" as const, line: configuration.beyondLine, why: preset.never });
  const whenUndecided = () => ({ tone: "gold" as const, line: configuration.undecidedLine, why: undefined });
  const status = match(result.status)
    .with("inside", whenInside)
    .with("broken", whenBroken)
    .with("beyond", whenBeyond)
    .with("undecided", whenUndecided)
    .exhaustive();
  const foundLine = match(state.found)
    .with("need", constant(configuration.needLine))
    .with("far", constant(configuration.farLine))
    .with("never", constant(preset.never ?? ""))
    .with("idle", constant(""))
    .exhaustive();
  const readNote =
    state.probe !== null ? (
      <RichLine
        className={cauchy.step()}
        text={fill(configuration.readLine, { n: state.probe, v: showRational(state.values[state.probe], mark) })}
      />
    ) : null;
  const whyNote = status.why ? (
    <span className={cauchy.why()}>
      <RichMathText text={fill(status.why, slots)} />
    </span>
  ) : null;
  const foundNote = foundLine ? (
    <RichLine className={CAUCHY_WINDOW_CARD.goldStep.className} text={fill(foundLine, slots)} />
  ) : null;
  const renderTermChip = (rational: Rational, index: number) => (
    <span key={index} className={cauchy.termItem({ beyond: index > state.ell })}>
      <RichMathText text={fill(configuration.termCell, { n: index, v: showRational(rational, mark) })} />
    </span>
  );
  const termChips = map(slice(state.values, 0, TERM_CHIPS), renderTermChip);
  return (
    <div className={cauchy.panel()}>
      <RichLine className={cauchy.note()} text={preset.note} />
      {readNote}
      <p className={cauchy.step({ tone: status.tone })}>
        <RichMathText text={fill(status.line, slots)} />
        {whyNote}
      </p>
      {foundNote}
      <LabelledRow
        className={LAB_STACKS.close}
        label={configuration.termsTitle}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={cauchy.terms()}>{termChips}</div>
      </LabelledRow>
      <RichLine className={cauchy.texBox()} text={configuration.ruleTex} />
      <RichLine className={cauchy.verdict({ ok: preset.why !== undefined })} text={preset.verdict} />
    </div>
  );
}

interface TermsChartProps {
  readonly configuration: CauchyWindowConfiguration;
  readonly slots: ReturnType<typeof useCauchyWindow>["slots"];
  readonly state: ReturnType<typeof useCauchyWindow>;
  readonly mark: string;
}

/** The terms against n, with the band they have to stay in. */
export function TermsChart({ configuration, slots, state, mark }: TermsChartProps) {
  const chartTags = { axis: configuration.axisTag, limit: fill(configuration.thresholdTag, slots) };
  const chartSeries = [{ key: "f", values: state.chart.values, color: "#c98a3c" }] as const;
  return (
    <>
      <CauchyChart
        {...CAUCHY_WINDOW_CARD.chart}
        last={state.last}
        series={chartSeries}
        range={state.chart.range}
        limit={state.ell}
        band={state.chart.band}
        pair={state.chart.pair}
        probe={state.probe}
        mark={mark}
        tags={chartTags}
        onProbe={state.setProbe}
        onPick={state.setLimit}
      />
      <div className={cauchy.legend()}>
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_WINDOW_CARD.termSwatch.className}
          label={configuration.legendTerm}
        />
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_WINDOW_CARD.bandSwatch.className}
          label={configuration.legendBand}
        />
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_WINDOW_CARD.pairSwatch.className}
          label={configuration.legendPair}
        />
      </div>
    </>
  );
}
