"use client";

import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { CauchyChart } from "./CauchyChart";
import { fill } from "./inverse-math-text";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { cauchy } from "./CauchyLabs.styles";
import { constant } from "lodash-es";
import type { SameReadoutProps, TuningChartsProps } from "./cauchy-same-card-types";

const FIRST_TONE = "#e06a4f";

const SECOND_TONE = "#2a9d8f";

const HEIGHT_TONE = "#a8761c";

const CAUCHY_SAME_CARD = {
  goldStep: { className: cauchy.step({ tone: "gold" }) },
  tuningsChart: { height: 210, band: null, pair: null },
  firstSwatch: { className: cauchy.swatch({ kind: "f" }) },
  secondSwatch: { className: cauchy.swatch({ kind: "g" }) },
  differenceChart: { height: 190 },
  differenceSwatch: { className: cauchy.swatch({ kind: "a" }) },
  bandSwatch: { className: cauchy.swatch({ kind: "band" }) },
} as const;

/** What the two sequences do beyond ℓ, and whether they are the same real. */
export function SameReadout({ state, configuration, slots, result, pair }: SameReadoutProps) {
  const whenInside = () => ({ tone: "ok" as const, line: configuration.insideLine, why: pair.why });
  const whenBrokenOrBeyond = () => ({ tone: "warn" as const, line: configuration.brokenLine, why: undefined });
  const whenUndecided = () => ({ tone: "gold" as const, line: configuration.undecidedLine, why: undefined });
  const status = match(result.status)
    .with("inside", whenInside)
    .with("broken", "beyond", whenBrokenOrBeyond)
    .with("undecided", whenUndecided)
    .exhaustive();
  const foundLine = match(state.found)
    .with("need", constant(configuration.needLine))
    .with("far", constant(configuration.farLine))
    .with("never", constant(pair.never ?? ""))
    .with("idle", constant(""))
    .exhaustive();
  const readLine = state.read ? (
    <RichLine className={cauchy.step()} text={fill(configuration.readLine, state.read)} />
  ) : null;
  const whyNote = status.why ? (
    <span className={cauchy.why()}>
      <RichMathText text={fill(status.why, slots)} />
    </span>
  ) : null;
  const foundNote = foundLine ? (
    <RichLine className={CAUCHY_SAME_CARD.goldStep.className} text={fill(foundLine, slots)} />
  ) : null;
  return (
    <div className={cauchy.panel()}>
      <RichLine className={cauchy.note()} text={pair.note} />
      {readLine}
      <p className={cauchy.step({ tone: status.tone })}>
        <RichMathText text={fill(status.line, slots)} />
        {whyNote}
      </p>
      {foundNote}
      <RichLine className={cauchy.texBox()} text={configuration.ruleTex} />
      <RichLine className={cauchy.verdict({ ok: result.isSame })} text={pair.verdict} />
    </div>
  );
}

/** Both sequences above, their difference below. */
export function TuningCharts({ state, mark, configuration, slots, pair }: TuningChartsProps) {
  const shared = {
    last: state.last,
    limit: state.ell,
    probe: state.probe,
    mark,
    onProbe: state.setProbe,
    onPick: state.setLimit,
  };
  const limitTag = fill(configuration.thresholdTag, slots);
  const firstTags = { axis: configuration.axisTag, limit: limitTag };
  const secondTags = { axis: configuration.axisTag, limit: limitTag };
  const tuningsChartSeries = [
    { key: "f", values: state.top.firstNumbers, color: FIRST_TONE },
    { key: "g", values: state.top.secondNumbers, color: SECOND_TONE },
  ] as const;
  const differenceChartSeries = [{ key: "h", values: state.bottom.height, color: HEIGHT_TONE }] as const;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={configuration.topTag} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <CauchyChart
        {...shared}
        {...CAUCHY_SAME_CARD.tuningsChart}
        range={state.top.range}
        series={tuningsChartSeries}
        tags={firstTags}
      />
      <div className={cauchy.legend()}>
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_SAME_CARD.firstSwatch.className}
          label={pair.firstSequenceName}
        />
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_SAME_CARD.secondSwatch.className}
          label={pair.secondSequenceName}
        />
      </div>
      <span className={LAB_LOOKS.smallCapsLabel}>{configuration.differenceTag}</span>
      <CauchyChart
        {...shared}
        {...CAUCHY_SAME_CARD.differenceChart}
        range={state.bottom.range}
        band={state.bottom.band}
        pair={state.bottom.pair}
        series={differenceChartSeries}
        tags={secondTags}
      />
      <div className={cauchy.legend()}>
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_SAME_CARD.differenceSwatch.className}
          label={configuration.legendDifference}
        />
        <LegendItem
          className={cauchy.legendItem()}
          swatch={CAUCHY_SAME_CARD.bandSwatch.className}
          label={configuration.legendBand}
        />
      </div>
    </LabelledRow>
  );
}
