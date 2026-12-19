"use client";

import React from "react";
import { ChevronsDown, RotateCcw } from "lucide-react";
import { find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfTex, ArfUnwrapConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { fill } from "./inv-math";
import { nodeTex, numTex } from "./arf-tex";
import { useArfUnwrap } from "./use-arf-unwrap";
import { ArfUnwrapLayer } from "./ArfUnwrapLayer";
import { lab } from "./lab.styles";
import { arf } from "./ArithReflectionsLabs.styles";

/**
 * Lab 1 · unwrapping a number: pick 0, −1, ½ or √2 and open it member by member, a set of sets of … of naturals,
 * each layer saying what kind of object it is and how deep the braces still go. The pair switch rebuilds every
 * layer with mirrored pairs ‖a, b‖ or Wiener's pairs: other sets (Wiener's one brace deeper per pair), the same
 * arithmetic; under the mirrored pairs −1 turns out to be the very set the ordinary pairs call 1.
 */
export function ArfUnwrapCard({ config, tex }: { readonly config: ArfUnwrapConfig; readonly tex: ArfTex }) {
  const st = useArfUnwrap(config);
  const pairWords = find(config.pairs, { id: st.def }) ?? config.pairs[0];
  const top = st.layers[0];
  const name = top ? `$${nodeTex(top.node, tex, st.def)}$` : "";
  const words = { name, pair: pairWords.label };
  const compareLine = match(st.compare)
    .with({ kind: "base" }, () => config.baseLine)
    .with({ kind: "same" }, () => fill(config.sameLine, words))
    .with({ kind: "alias" }, ({ alias }) => fill(config.aliasLine, { ...words, alias: `$${numTex(alias, tex)}$` }))
    .with({ kind: "differ" }, () => fill(config.differLine, words))
    .exhaustive();

  const startButtons = map(config.starts, ({ id, label }) => {
    const chooseStart = () => st.choose(id);
    return (
      <button key={id} type="button" onClick={chooseStart} className={lab.toggle({ active: id === st.start.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const pairButtons = map(config.pairs, ({ id, label }) => {
    const chooseDef = () => st.setDef(id);
    return (
      <button key={id} type="button" onClick={chooseDef} className={lab.segmentItem({ active: id === st.def })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const layerRows = map(st.layers, (layer, k) => (
    <ArfUnwrapLayer key={`${st.def}-${k}`} layer={layer} k={k} def={st.def} config={config} tex={tex} onOpen={st.open} />
  ));
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={arf.layout()}>
        <div className={arf.panel()}>
          <span className={arf.stepHead()}>{config.startsLabel}</span>
          <div className={arf.row()}>
            {startButtons}
          </div>
        </div>
        <div className={arf.panel()}>
          <span className={arf.stepHead()}>{config.pairLabel}</span>
          <div className={lab.segment({ className: "w-fit" })}>
            {pairButtons}
          </div>
          <div className={arf.texBox({ align: "center" })}><MathTex tex={pairWords.ruleTex} /></div>
          <p className={arf.stepHead()}><RichMathText text={pairWords.note} /></p>
        </div>
      </div>

      <div className={arf.verdict({ ok: st.compare.kind === "base" || st.compare.kind === "same" })}>
        <RichMathText text={fill(config.depthLine, { name, d: st.depth, pair: pairWords.label })} />
        <span className="mt-1 block font-normal"><RichMathText text={compareLine} /></span>
      </div>

      <div className="space-y-3">
        {layerRows}
      </div>

      <div className={arf.row()}>
        <button type="button" onClick={st.deep} className={lab.toggle({ active: true })}>
          <ChevronsDown className="mr-1 inline h-3.5 w-3.5" />{config.deepLabel}
        </button>
        <button type="button" onClick={st.reset} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>
      <p className={arf.note()}><RichMathText text={config.forgetNote} /></p>
    </section>
  );
}
