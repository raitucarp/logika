"use client";

import React from "react";
import { difference, filter, find, includes, map } from "lodash-es";
import type { FnkBenchConfig, FnkMember, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnkArrowDiagram } from "./FnkArrowDiagram";
import { FnkLampPanel } from "./FnkLampPanel";
import { classify, fill, nameOf, rangeOf, setTex } from "./fnk-kind-math";
import { useFnkBench } from "./use-fnk-bench";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkBenchCardProps {
  config: FnkBenchConfig;
  dancers: FnkMember[];
  mats: FnkMember[];
  verdictCopy: FnkVerdictCopy;
  /** KaTeX names of the domain and codomain. */
  sets: { domain: string; codomain: string };
}

/** Lab 1: draw a function from dancers to mats and watch the three lamps; roll up the empty mats to change only B. */
export function FnkBenchCard({ config, dancers, mats, verdictCopy, sets }: FnkBenchCardProps) {
  const bench = useFnkBench({ dancers, mats }, config.presets);
  const { state } = bench;
  const range = rangeOf(state.dancers, state.mats, state.f);
  const shown = state.rolled ? range : state.mats;
  const verdict = classify(state.dancers, shown, state.f);
  const pick = (ids: string[], pool: FnkMember[]) => filter(pool, (m) => includes(ids, m.id));
  const order = (ids: string[], pool: FnkMember[]) => map(ids, (id) => find(pool, { id }) ?? { id, name: id });
  const preset = find(config.presets, { id: state.presetId ?? "" });
  const letter = { f: preset?.fn ?? config.freeLetter };
  const valuesTex = map(state.dancers, (d) => `${letter.f}(${d}) = ${state.f[d]}`).join(",\\; ");

  const stepper = (label: string, onClick: () => void, disabled: boolean) => (
    <button type="button" onClick={onClick} disabled={disabled} className={fnk.stepper()}>{label}</button>
  );

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => bench.loadPreset(p.id)} className={lab.toggle({ active: state.presetId === p.id, shape: "pill" })}>
            {p.label}
          </button>
        ))}
      </div>
      {preset && <p className={prop.note()}><RichMathText text={preset.note} /></p>}

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={fnk.sizeRow()}>
            <span className={lab.label()}>{config.sizeLabel}</span>
            {stepper(config.removeDancerLabel, bench.removeDancer, state.dancers.length <= 1)}
            {stepper(config.addDancerLabel, bench.addDancer, !bench.canAddDancer)}
            {stepper(config.removeMatLabel, bench.removeMat, state.rolled || state.mats.length <= 1)}
            {stepper(config.addMatLabel, bench.addMat, !bench.canAddMat)}
          </div>
          <div className={prop.graphFrame()}>
            <FnkArrowDiagram
              dancers={order(state.dancers, dancers)}
              mats={order(shown, mats)}
              rolled={state.rolled ? pick(difference(state.mats, range), mats) : []}
              f={state.f}
              verdict={verdict}
              domainLabel={config.domainLabel}
              codomainLabel={config.codomainLabel}
              selected={state.selected}
              onDancer={bench.clickDancer}
              onMat={bench.clickMat}
            />
            <p className={prop.graphHint()}>
              {state.selected ? fill(config.selectedTemplate, { name: nameOf(dancers, state.selected) }) : config.pickHint}
            </p>
          </div>
        </div>

        <div className={prop.panel()}>
          <div className={prop.row()}>
            <span className={lab.label()}>{config.codomainModeLabel}</span>
            <div className={lab.segment()}>
              {map([false, true], (rolled) => (
                <button key={String(rolled)} type="button" onClick={() => bench.setRolled(rolled)} className={lab.segmentItem({ active: state.rolled === rolled })}>
                  <RichMathText text={rolled ? config.rangeCodomainLabel : config.fullCodomainLabel} />
                </button>
              ))}
            </div>
          </div>
          <div className={fnk.texBox()}>
            <div><MathTex tex={fill(state.rolled ? config.rangeFunctionTex : config.functionTex, letter)} /></div>
            <div><MathTex tex={`${sets.domain} = ${setTex(state.dancers)},\\quad ${sets.codomain} = ${setTex(state.mats)}`} /></div>
            <div><MathTex tex={valuesTex} /></div>
            <div><MathTex tex={`${fill(config.rangeTex, letter)} = ${setTex(range)}`} /></div>
          </div>
          {state.rolled && <p className={prop.note()}><RichMathText text={config.rangeNote} /></p>}
          <FnkLampPanel verdict={verdict} copy={verdictCopy} dancers={dancers} mats={mats} letter={letter.f} />
        </div>
      </div>
    </section>
  );
}
