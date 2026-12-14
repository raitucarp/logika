"use client";

import React from "react";
import { filter, find, map } from "lodash-es";
import type { InvBenchConfig, InvChecksCopy, InvMember } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { InvArrowDiagram } from "./InvArrowDiagram";
import { InvChecksPanel } from "./InvChecksPanel";
import { existLines } from "./inv-lines";
import { crowded, fill, judgePair, nameOf, setTexOf, texOf, unreached } from "./inv-math";
import { useInvBench } from "./use-inv-bench";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inv } from "./InversesLabs.styles";

interface InvBenchCardProps {
  config: InvBenchConfig;
  checks: InvChecksCopy;
  signs: InvMember[];
  spellings: InvMember[];
  sets: { domain: string; codomain: string };
}

/** Lab 1: f is given; draw g backwards and watch both round trips, g ∘ f and f ∘ g, come home or not. */
export function InvBenchCard({ config, checks, signs, spellings, sets }: InvBenchCardProps) {
  const bench = useInvBench(config.presets);
  const { state, m } = bench;
  const pools = { signs, spellings };
  const report = judgePair(m, state.g);
  const exist = existLines(m, checks, pools);
  const pick = (ids: string[], pool: InvMember[]) => map(ids, (id) => find(pool, { id }) ?? { id, name: id });
  const gaps = unreached(m);
  const clashes = crowded(m);
  const names = (ids: string[]) => map(ids, (id) => nameOf(spellings, id)).join(", ");
  const fTex = map(m.signs, (x) => `f(${texOf(signs, x)}) = ${texOf(spellings, m.f[x])}`).join(",\\; ");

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
      <p className={prop.note()}><RichMathText text={bench.preset.note} /></p>

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={prop.graphFrame()}>
            <InvArrowDiagram
              signs={pick(m.signs, signs)}
              spellings={pick(m.spellings, spellings)}
              f={m.f}
              g={state.g}
              lostSigns={map(filter(report.left, (t) => !t.ok && t.back !== undefined), "x")}
              lostSpellings={map(filter(report.right, (t) => !t.ok && t.x !== undefined), "y")}
              unreached={gaps}
              domainLabel={config.domainLabel}
              codomainLabel={config.codomainLabel}
              selected={state.selected}
              onSign={bench.clickSign}
              onSpelling={bench.clickSpelling}
            />
            <div className={inv.legend()}>
              <span className={inv.legendItem()}><span className={inv.legendLine({ tone: "forth" })} />{config.forthLegend}</span>
              <span className={inv.legendItem()}><span className={inv.legendLine({ tone: "back" })} />{config.backLegend}</span>
            </div>
            <p className={prop.graphHint()}>
              {state.selected ? fill(config.selectedTemplate, { name: nameOf(spellings, state.selected) }) : config.pickHint}
            </p>
          </div>
          <div className={inv.buttons()}>
            <button type="button" onClick={() => bench.buildLeft()} disabled={!exist.hasLeft} className={lab.toggle({ shape: "pill", outlined: true, className: "disabled:cursor-not-allowed disabled:opacity-40" })}>{config.leftProofLabel}</button>
            <button type="button" onClick={bench.buildRight} disabled={!exist.hasRight} className={lab.toggle({ shape: "pill", outlined: true, className: "disabled:cursor-not-allowed disabled:opacity-40" })}>{config.rightProofLabel}</button>
            <button type="button" onClick={bench.clear} className={lab.toggle({ shape: "pill", outlined: true })}>{config.clearLabel}</button>
          </div>
          {exist.hasLeft && gaps.length > 0 && (
            <div className="space-y-2">
              <div className={prop.row({ tight: true })}>
                <span className={lab.label()}>{config.defaultLabel}</span>
                {map(m.signs, (x) => (
                  <button key={x} type="button" onClick={() => bench.buildLeft(x)} className={lab.memberToggle({ active: state.fallback === x, fill: "secondary", shape: "letter" })}>{x}</button>
                ))}
              </div>
              <p className={prop.note()}><RichMathText text={fill(config.defaultNote, { list: names(gaps) })} /></p>
            </div>
          )}
          {exist.hasRight && clashes.length > 0 && <p className={prop.note()}><RichMathText text={fill(config.choiceNote, { list: names(clashes) })} /></p>}
        </div>

        <div className={prop.panel()}>
          <div className={inv.texBox()}>
            <div><MathTex tex={config.functionTex} /></div>
            <div><MathTex tex={`${sets.domain} = ${setTexOf(signs, m.signs)},\\quad ${sets.codomain} = ${setTexOf(spellings, m.spellings)}`} /></div>
            <div><MathTex tex={fTex} /></div>
          </div>
          <div className={inv.exist()}>
            <span className={lab.label({ size: "xs", caps: true })}>{checks.existLabel}</span>
            <p><RichMathText text={exist.injective} /></p>
            <p><RichMathText text={exist.surjective} /></p>
          </div>
          <InvChecksPanel report={report} copy={checks} signs={signs} spellings={spellings} />
        </div>
      </div>
    </section>
  );
}
