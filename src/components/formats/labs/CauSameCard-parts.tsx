"use client";

import React from "react";
import { match } from "ts-pattern";
import type { CauSameConfig } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabelledRow } from "./LabelledRow";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { CauChart } from "./CauChart";
import { fill } from "./inv-math";
import { useCauSame } from "./use-cau-same";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { cau } from "./CauchyLabs.styles";
import type { CauSamePair } from "@/data/schema/cauchy-lab-same";
import type { CauSameResult } from "./cau-same";

const F_TONE = "#e06a4f";

const G_TONE = "#2a9d8f";

const H_TONE = "#a8761c";

const CAU_SAME_CARD = {
  goldStep: { className: cau.step({ tone: "gold" }) },
  tuningsChart: { height: 210, band: null, pair: null },
  fSwatch: { className: cau.swatch({ kind: "f" }) },
  gSwatch: { className: cau.swatch({ kind: "g" }) },
  differenceChart: { height: 190 },
  differenceSwatch: { className: cau.swatch({ kind: "a" }) },
  bandSwatch: { className: cau.swatch({ kind: "band" }) },
} as const;

interface SameReadoutProps {
  readonly st: ReturnType<typeof useCauSame>;
  readonly config: CauSameConfig;
  readonly slots: ReturnType<typeof useCauSame>["slots"];
  readonly result: CauSameResult;
  readonly pair: CauSamePair;
}

/** What the two sequences do beyond ℓ, and whether they are the same real. */
export function SameReadout({ st, config, slots, result, pair }: SameReadoutProps) {
  const status = match(result.status)
    .with("inside", () => ({ tone: "ok" as const, line: config.insideLine, why: pair.why }))
    .with("broken", "beyond", () => ({ tone: "warn" as const, line: config.brokenLine, why: undefined }))
    .with("undecided", () => ({ tone: "gold" as const, line: config.undecidedLine, why: undefined }))
    .exhaustive();
  const foundLine = match(st.found)
    .with("need", () => config.needLine)
    .with("far", () => config.farLine)
    .with("never", () => pair.never ?? "")
    .with("idle", () => "")
    .exhaustive();
  const readLine = st.read ? <RichLine className={cau.step()} text={fill(config.readLine, st.read)} /> : null;
  const whyNote = status.why ? (
    <span className={cau.why()}>
      <RichMathText text={fill(status.why, slots)} />
    </span>
  ) : null;
  const foundNote = foundLine ? <RichLine className={CAU_SAME_CARD.goldStep.className} text={fill(foundLine, slots)} /> : null;
  return (
    <div className={cau.panel()}>
      <RichLine className={cau.note()} text={pair.note} />
      {readLine}
      <p className={cau.step({ tone: status.tone })}>
        <RichMathText text={fill(status.line, slots)} />
        {whyNote}
      </p>
      {foundNote}
      <RichLine className={cau.texBox()} text={config.ruleTex} />
      <RichLine className={cau.verdict({ ok: result.isSame })} text={pair.verdict} />
    </div>
  );
}

interface TuningChartsProps {
  readonly st: ReturnType<typeof useCauSame>;
  readonly mark: string;
  readonly config: CauSameConfig;
  readonly slots: ReturnType<typeof useCauSame>["slots"];
  readonly pair: CauSamePair;
}

/** Both sequences above, their difference below. */
export function TuningCharts({ st, mark, config, slots, pair }: TuningChartsProps) {
  const shared = { last: st.last, ell: st.ell, probe: st.probe, mark, onProbe: st.setProbe, onPick: st.setEll };
  const ellTag = fill(config.ellTag, slots);
  const firstTags = { axis: config.axisTag, ell: ellTag };
  const secondTags = { axis: config.axisTag, ell: ellTag };
  const tuningsChartSeries = [
    { key: "f", values: st.top.f, color: F_TONE },
    { key: "g", values: st.top.g, color: G_TONE },
  ] as const;
  const differenceChartSeries = [{ key: "h", values: st.bottom.h, color: H_TONE }] as const;
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.topTag} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <CauChart {...shared} {...CAU_SAME_CARD.tuningsChart} range={st.top.range} series={tuningsChartSeries} tags={firstTags} />
      <div className={cau.legend()}>
        <LegendItem className={cau.legendItem()} swatch={CAU_SAME_CARD.fSwatch.className} label={pair.fName} />
        <LegendItem className={cau.legendItem()} swatch={CAU_SAME_CARD.gSwatch.className} label={pair.gName} />
      </div>
      <span className={LAB_LOOKS.smallCapsLabel}>{config.diffTag}</span>
      <CauChart
        {...shared}
        {...CAU_SAME_CARD.differenceChart}
        range={st.bottom.range}
        band={st.bottom.band}
        pair={st.bottom.pair}
        series={differenceChartSeries}
        tags={secondTags}
      />
      <div className={cau.legend()}>
        <LegendItem className={cau.legendItem()} swatch={CAU_SAME_CARD.differenceSwatch.className} label={config.legendDiff} />
        <LegendItem className={cau.legendItem()} swatch={CAU_SAME_CARD.bandSwatch.className} label={config.legendBand} />
      </div>
    </LabelledRow>
  );
}
