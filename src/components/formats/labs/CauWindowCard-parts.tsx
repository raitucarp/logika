"use client";

import React from "react";
import { map, slice } from "lodash-es";
import { match } from "ts-pattern";
import type { CauWindowConfig, CauSeqPreset } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { CauChart } from "./CauChart";
import { showRat } from "./cau-rat";
import { fill } from "./inv-math";
import { useCauWindow } from "./use-cau-window";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { cau } from "./CauchyLabs.styles";
import type { CauWindowResult } from "./cau-window";

const TERM_CHIPS = 8;

const CAU_WINDOW_CARD = {
  goldStep: { className: cau.step({ tone: "gold" }) },
  chart: { height: 260 },
  termSwatch: { className: cau.swatch({ kind: "term" }) },
  bandSwatch: { className: cau.swatch({ kind: "band" }) },
  pairSwatch: { className: cau.swatch({ kind: "pair" }) },
} as const;

interface WindowReadoutProps {
  readonly st: ReturnType<typeof useCauWindow>;
  readonly config: CauWindowConfig;
  readonly mark: string;
  readonly slots: ReturnType<typeof useCauWindow>["slots"];
  readonly result: CauWindowResult;
  readonly preset: CauSeqPreset;
}

/** What happens beyond ℓ, and whether the sequence is Cauchy. */
export function WindowReadout({ st, config, mark, slots, result, preset }: WindowReadoutProps) {
  const status = match(result.status)
    .with("inside", () => ({ tone: "ok" as const, line: config.insideLine, why: preset.why }))
    .with("broken", () => ({ tone: "warn" as const, line: config.brokenLine, why: undefined }))
    .with("beyond", () => ({ tone: "warn" as const, line: config.beyondLine, why: preset.never }))
    .with("undecided", () => ({ tone: "gold" as const, line: config.undecidedLine, why: undefined }))
    .exhaustive();
  const foundLine = match(st.found)
    .with("need", () => config.needLine)
    .with("far", () => config.farLine)
    .with("never", () => preset.never ?? "")
    .with("idle", () => "")
    .exhaustive();
  const readNote =
    st.probe !== null ? (
      <RichLine className={cau.step()} text={fill(config.readLine, { n: st.probe, v: showRat(st.values[st.probe], mark) })} />
    ) : null;
  const whyNote = status.why ? (
    <span className={cau.why()}>
      <RichMathText text={fill(status.why, slots)} />
    </span>
  ) : null;
  const foundNote = foundLine ? <RichLine className={CAU_WINDOW_CARD.goldStep.className} text={fill(foundLine, slots)} /> : null;
  const termChips = map(slice(st.values, 0, TERM_CHIPS), (v, n) => (
    <span key={n} className={cau.termItem({ beyond: n > st.ell })}>
      <RichMathText text={fill(config.termCell, { n, v: showRat(v, mark) })} />
    </span>
  ));
  return (
    <div className={cau.panel()}>
      <RichLine className={cau.note()} text={preset.note} />
      {readNote}
      <p className={cau.step({ tone: status.tone })}>
        <RichMathText text={fill(status.line, slots)} />
        {whyNote}
      </p>
      {foundNote}
      <LabelledRow className={LAB_STACKS.close} label={config.termsTitle} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={cau.terms()}>{termChips}</div>
      </LabelledRow>
      <RichLine className={cau.texBox()} text={config.ruleTex} />
      <RichLine className={cau.verdict({ ok: preset.why !== undefined })} text={preset.verdict} />
    </div>
  );
}

interface TermsChartProps {
  readonly config: CauWindowConfig;
  readonly slots: ReturnType<typeof useCauWindow>["slots"];
  readonly st: ReturnType<typeof useCauWindow>;
  readonly mark: string;
}

/** The terms against n, with the band they have to stay in. */
export function TermsChart({ config, slots, st, mark }: TermsChartProps) {
  const chartTags = { axis: config.axisTag, ell: fill(config.ellTag, slots) };
  const chartSeries = [{ key: "f", values: st.chart.values, color: "#c98a3c" }] as const;
  return (
    <>
      <CauChart
        {...CAU_WINDOW_CARD.chart}
        last={st.last}
        series={chartSeries}
        range={st.chart.range}
        ell={st.ell}
        band={st.chart.band}
        pair={st.chart.pair}
        probe={st.probe}
        mark={mark}
        tags={chartTags}
        onProbe={st.setProbe}
        onPick={st.setEll}
      />
      <div className={cau.legend()}>
        <LegendItem className={cau.legendItem()} swatch={CAU_WINDOW_CARD.termSwatch.className} label={config.legendTerm} />
        <LegendItem className={cau.legendItem()} swatch={CAU_WINDOW_CARD.bandSwatch.className} label={config.legendBand} />
        <LegendItem className={cau.legendItem()} swatch={CAU_WINDOW_CARD.pairSwatch.className} label={config.legendPair} />
      </div>
    </>
  );
}
