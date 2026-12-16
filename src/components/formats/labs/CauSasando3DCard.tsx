"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import type { CauSasandoConfig } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CauSasando3D } from "./CauSasando3D";
import { CauBisectTable } from "./CauBisectTable";
import { CauChips } from "./CauControls";
import { fill } from "./inv-math";
import { useCauSasando } from "./use-cau-sasando";
import { lab } from "./lab.styles";
import { cau } from "./CauchyLabs.styles";

/**
 * Lab 3 · the sasando in 3D: Ita tunes a string of Bapa Lodo's sasando from above and from below, halving the gap
 * with every turn of the peg, while the bamboo scale beside it zooms in two times at every step.
 */
export function CauSasando3DCard({ config, mark }: { config: CauSasandoConfig; mark: string }) {
  const st = useCauSasando(config, mark);
  const atEnd = st.n >= config.maxSteps;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <CauChips label={config.setsLabel} items={config.sets} active={st.setIdx} onPick={st.chooseSet} />
      <p className={cau.texBox()}><RichMathText text={st.set.setTex} /></p>
      <div className={cau.row()}>
        <button type="button" onClick={st.back} disabled={st.n === 0} className={lab.toggle({ outlined: true })}>
          <ChevronLeft className="mr-1 inline h-3.5 w-3.5" />{config.backLabel}
        </button>
        <button type="button" onClick={st.step} disabled={atEnd} className={lab.toggle({ active: !atEnd })}>
          {config.stepLabel}<ChevronRight className="ml-1 inline h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={st.togglePlay} disabled={atEnd} className={lab.toggle({ active: st.playing, outlined: true })}>
          {st.playing ? <Pause className="mr-1 inline h-3.5 w-3.5" /> : <Play className="mr-1 inline h-3.5 w-3.5" />}
          {st.playing ? config.pauseLabel : config.playLabel}
        </button>
        <button type="button" onClick={st.reset} disabled={st.n === 0} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <CauSasando3D setId={st.set.id} rows={st.views} n={st.n} lub={st.lub} lubText={st.lubText} picked={st.picked}
        hint={config.stageHint} tag={st.tag} onPick={st.pick} />
      <div className={cau.legend()}>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "f" })} />{config.legendF}</span>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "g" })} />{config.legendG}</span>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "a" })} />{config.legendA}</span>
        <span className={cau.legendItem()}><span className={cau.swatch({ kind: "lub" })} />{config.legendLub}</span>
      </div>

      <div className={cau.panel()}>
        <p className={cau.note()}><RichMathText text={st.set.note} /></p>
        {st.picked && <p className={cau.step({ tone: "gold" })}><RichMathText text={fill(config.picks[st.picked], st.slots)} /></p>}
        <p className={cau.step({ tone: st.n === 0 ? "plain" : "ok" })}>
          <RichMathText text={fill(st.moveLine, st.prevSlots)} />
          {st.n > 0 && <span className={cau.why()}><RichMathText text={fill(config.gapLine, st.slots)} /></span>}
        </p>
        {atEnd && <p className={cau.step({ tone: "gold" })}><RichMathText text={fill(config.endLine, st.slots)} /></p>}
        <CauBisectTable config={config} rows={st.rows} n={st.n} mark={mark} />
        <div className={cau.verdict({ ok: true, className: "space-y-2" })}>
          {map(config.verdictLines, (line) => <p key={line}><RichMathText text={line} /></p>)}
        </div>
      </div>
    </section>
  );
}
