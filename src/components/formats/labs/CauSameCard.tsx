"use client";

import React from "react";
import { match } from "ts-pattern";
import type { CauSameConfig } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CauChart } from "./CauChart";
import { CauChips, CauEllRow, CauEpsChips } from "./CauControls";
import { fill } from "./inv-math";
import { useCauSame } from "./use-cau-same";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

const F_TONE = "#e06a4f";
const G_TONE = "#2a9d8f";
const H_TONE = "#a8761c";

/**
 * Lab 2 · the same-note checker: two tunings f and g of one string, and underneath their difference f − g.
 * They are the same note, f ≎ g, when f − g tends to 0: for every ε there is an ℓ with |(f − g)(n)| < ε beyond ℓ.
 */
export function CauSameCard({ config, mark }: { readonly config: CauSameConfig; readonly mark: string }) {
  const st = useCauSame(config, mark);
  const { pair, result, slots } = st;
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
  const shared = { last: st.last, ell: st.ell, probe: st.probe, mark, onProbe: st.setProbe, onPick: st.setEll };
  const ellTag = fill(config.ellTag, slots);

  const firstTags = { axis: config.axisTag, ell: ellTag };
  const secondTags = { axis: config.axisTag, ell: ellTag };
  const readLine = st.read ? <p className={cau.step()}><RichMathText text={fill(config.readLine, st.read)} /></p> : null;
  const whyNote = status.why ? <span className={cau.why()}><RichMathText text={fill(status.why, slots)} /></span> : null;
  const foundNote = foundLine ? <p className={cau.step({ tone: "gold" })}><RichMathText text={fill(foundLine, slots)} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <CauChips label={config.pairsLabel} items={config.pairs} active={st.pairIdx} onPick={st.choosePair} />
      <CauEpsChips label={config.epsLabel} epsilons={config.epsilons} active={st.epsIdx} onPick={st.chooseEps} />
      <CauEllRow label={config.ellLabel} ell={st.ell} maxEll={st.maxEll} findLabel={config.findLabel} zoomLabel={config.zoomLabel}
        isZoomed={st.isZoomed} onEll={st.setEll} onFind={st.find} onZoom={st.toggleZoom} />

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.topTag}</span>
        <CauChart {...shared} height={210} range={st.top.range} band={null} pair={null}
          series={[{ key: "f", values: st.top.f, color: F_TONE }, { key: "g", values: st.top.g, color: G_TONE }]}
          tags={firstTags} />
        <div className={cau.legend()}>
          <span className={cau.legendItem()}><span className={cau.swatch({ kind: "f" })} />{pair.fName}</span>
          <span className={cau.legendItem()}><span className={cau.swatch({ kind: "g" })} />{pair.gName}</span>
        </div>
        <span className={lab.label({ size: "xs", caps: true })}>{config.diffTag}</span>
        <CauChart {...shared} height={190} range={st.bottom.range} band={st.bottom.band} pair={st.bottom.pair}
          series={[{ key: "h", values: st.bottom.h, color: H_TONE }]} tags={secondTags} />
        <div className={cau.legend()}>
          <span className={cau.legendItem()}><span className={cau.swatch({ kind: "a" })} />{config.legendDiff}</span>
          <span className={cau.legendItem()}><span className={cau.swatch({ kind: "band" })} />{config.legendBand}</span>
        </div>
      </div>

      <div className={cau.panel()}>
        <p className={cau.note()}><RichMathText text={pair.note} /></p>
        {readLine}
        <p className={cau.step({ tone: status.tone })}>
          <RichMathText text={fill(status.line, slots)} />
          {whyNote}
        </p>
        {foundNote}
        <p className={cau.texBox()}><RichMathText text={config.ruleTex} /></p>
        <p className={cau.verdict({ ok: result.isSame })}><RichMathText text={pair.verdict} /></p>
      </div>
    </section>
  );
}
