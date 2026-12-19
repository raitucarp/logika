"use client";

import React from "react";
import { map, slice } from "lodash-es";
import { match } from "ts-pattern";
import type { CauWindowConfig } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CauChart } from "./CauChart";
import { CauChips, CauEllRow, CauEpsChips } from "./CauControls";
import { showRat } from "./cau-rat";
import { fill } from "./inv-math";
import { useCauWindow } from "./use-cau-window";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

const TERM_CHIPS = 8;

/**
 * Lab 1 · the ε-window bench: Ita plays a sequence of tunings, Bapa Lodo names a band ε, and the bench looks for
 * an ℓ beyond which every two tunings lie closer than ε (or shows the pair that defeats ℓ).
 */
export function CauWindowCard({ config, mark }: { readonly config: CauWindowConfig; readonly mark: string }) {
  const st = useCauWindow(config, mark);
  const { preset, result, slots } = st;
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

  const chartTags = { axis: config.axisTag, ell: fill(config.ellTag, slots) };
  const readNote = st.probe !== null ? <p className={cau.step()}><RichMathText text={fill(config.readLine, { n: st.probe, v: showRat(st.values[st.probe], mark) })} /></p> : null;
  const whyNote = status.why ? <span className={cau.why()}><RichMathText text={fill(status.why, slots)} /></span> : null;
  const foundNote = foundLine ? <p className={cau.step({ tone: "gold" })}><RichMathText text={fill(foundLine, slots)} /></p> : null;
  const termChips = map(slice(st.values, 0, TERM_CHIPS), (v, n) => (
    <span key={n} className={cau.termItem({ beyond: n > st.ell })}>
      <RichMathText text={fill(config.termCell, { n, v: showRat(v, mark) })} />
    </span>
  ));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <CauChips label={config.seqLabel} items={config.presets} active={st.presetIdx} onPick={st.choosePreset} />
      <CauEpsChips label={config.epsLabel} epsilons={config.epsilons} active={st.epsIdx} onPick={st.chooseEps} />
      <CauEllRow label={config.ellLabel} ell={st.ell} maxEll={st.maxEll} findLabel={config.findLabel} zoomLabel={config.zoomLabel}
        isZoomed={st.isZoomed} onEll={st.setEll} onFind={st.find} onZoom={st.toggleZoom} />

      <CauChart height={260} last={st.last} series={[{ key: "f", values: st.chart.values, color: "#c98a3c" }]} range={st.chart.range}
        ell={st.ell} band={st.chart.band} pair={st.chart.pair} probe={st.probe} mark={mark}
        tags={chartTags} onProbe={st.setProbe} onPick={st.setEll} />
      <div className={cau.legend()}>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "term" })} />{config.legendTerm}</span>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "band" })} />{config.legendBand}</span>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "pair" })} />{config.legendPair}</span>
      </div>

      <div className={cau.panel()}>
        <p className={cau.note()}><RichMathText text={preset.note} /></p>
        {readNote}
        <p className={cau.step({ tone: status.tone })}>
          <RichMathText text={fill(status.line, slots)} />
          {whyNote}
        </p>
        {foundNote}
        <div className="space-y-1.5">
          <span className={lab.label({ size: "xs", caps: true })}>{config.termsTitle}</span>
          <div className={cau.terms()}>
            {termChips}
          </div>
        </div>
        <p className={cau.texBox()}><RichMathText text={config.ruleTex} /></p>
        <p className={cau.verdict({ ok: preset.why !== undefined })}><RichMathText text={preset.verdict} /></p>
      </div>
    </section>
  );
}
