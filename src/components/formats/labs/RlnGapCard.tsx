"use client";

import React from "react";
import { Crosshair, RotateCcw, Sparkles } from "lucide-react";
import { map } from "lodash-es";
import type { RlnGapConfig } from "@/data/schema/real-line-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RlnGapLine } from "./RlnGapLine";
import { RlnGapReadout } from "./RlnGapReadout";
import { useRlnGap } from "./use-rln-gap";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

/**
 * Lab 2 · Ambe Tandi's search for the shortest batten that still reaches: the set {p ∈ ℚ : p² < 2 or p < 0} on a
 * bamboo ruler, its upper bounds in gold, and Ne' Lai's shave that beats every proposed bound with a smaller one,
 * however far the ruler is zoomed.
 */
export function RlnGapCard({ config }: { readonly config: RlnGapConfig }) {
  const gap = useRlnGap(config);
  const words = { candidate: config.candidateMark, improved: config.improvedMark, negative: config.negativeNote, decimalMark: config.decimalMark };

  const presetButtons = map(config.presets, (f) => {
    const choosePreset = () => gap.choose(f);
    const presetText = f.q === 1 ? String(f.p) : `${f.p}/${f.q}`;
    return (
      <button key={`${f.p}/${f.q}`} type="button" onClick={choosePreset} className={lab.toggle({ active: gap.pText === String(f.p) && gap.qText === String(f.q) && gap.steps === 0, outlined: true })}>
        {presetText}
      </button>
    );
  });
  const changeP = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => gap.typeP(target.value);
  const changeQ = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => gap.typeQ(target.value);
  const changeZoom = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => gap.setZoom(Number(target.value));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={rln.texBox()}><MathTex tex={config.setTex} /></div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.presetsLabel}</span>
        <div className={rln.row()}>
          {presetButtons}
        </div>
      </div>

      <div className={rln.entryRow()}>
        <label className="inline-flex items-center gap-2">
          <span className={lab.label()}>{config.pLabel}</span>
          <input type="text" inputMode="numeric" value={gap.pText} onChange={changeP} className={rln.entry()} />
        </label>
        <label className="inline-flex items-center gap-2">
          <span className={lab.label()}>{config.qLabel}</span>
          <input type="text" inputMode="numeric" value={gap.qText} onChange={changeQ} className={rln.entry()} />
        </label>
      </div>

      <div className={rln.row()}>
        <button type="button" onClick={gap.step} disabled={!gap.canStep} className={lab.toggle({ active: gap.canStep })}>
          <Sparkles className="mr-1 inline h-3.5 w-3.5" />{config.improveLabel}
        </button>
        <button type="button" onClick={gap.fit} disabled={!gap.cand} className={lab.toggle({ outlined: true })}>
          <Crosshair className="mr-1 inline h-3.5 w-3.5" />{config.fitLabel}
        </button>
        <button type="button" onClick={gap.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <label className={rln.sliderRow()}>
        <span className={lab.label()}>{config.zoomLabel}</span>
        <input type="range" min={0} max={config.maxZoom} value={gap.zoom} onChange={changeZoom} className={rln.slider()} />
        <span className={rln.value()}>{`×${10 ** gap.zoom}`}</span>
      </label>

      <div className={rln.board()}>
        <RlnGapLine zoom={gap.zoom} cand={gap.cand} next={gap.next} words={words} />
      </div>
      <div className={rln.legend()}>
        <span className={rln.legendItem()}><span className={rln.swatch({ kind: "inside" })} />{config.legendInside}</span>
        <span className={rln.legendItem()}><span className={rln.swatch({ kind: "bound" })} />{config.legendBound}</span>
        <span className={rln.legendItem()}><span className={rln.swatch({ kind: "gap" })} />{config.legendGap}</span>
      </div>

      <RlnGapReadout config={config} cand={gap.cand} next={gap.next} steps={gap.steps} zoom={gap.zoom} />
    </section>
  );
}
