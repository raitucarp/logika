"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { ChnDrawCopy, ChnMember, ChnNames, ChnPropertyConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { ChnChainEditor } from "./ChnChainEditor";
import { ChnKindBoard } from "./ChnKindBoard";
import { ChnRulePanel } from "./ChnRulePanel";
import { traceAll } from "./chn-chain-math";
import { chainKinds, collisionWitness, missWitness } from "./chn-property-math";
import { useChnChain } from "./use-chn-chain";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnPropertyCardProps {
  config: ChnPropertyConfig;
  members: ChnMember[];
  names: ChnNames;
  draw: ChnDrawCopy;
}

/** Lab 2 · what carries over: compose injective / surjective functions and watch the lamps of g ∘ f. */
export function ChnPropertyCard({ config, members, names, draw }: ChnPropertyCardProps) {
  const chain = useChnChain(config.presets);
  const { state } = chain;
  const preset = find(config.presets, { id: state.presetId ?? "" });
  const kinds = chainKinds(state.sets, state.f, state.g);
  const collision = collisionWitness(kinds, state.f);
  const miss = missWitness(state.sets, kinds, state.g);
  const traced = find(traceAll(state.sets.a, state.f, state.g), { x: state.traced ?? collision?.x ?? "" }) ?? null;

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={chn.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => chain.loadPreset(p.id)} className={lab.toggle({ active: state.presetId === p.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      {preset && <p className={chn.note()}><RichMathText text={preset.note} /></p>}

      <div className={chn.layout()}>
        <ChnChainEditor chain={chain} members={members} names={names} draw={draw} traced={traced} />
        <ChnKindBoard config={config} kinds={kinds} collision={collision} miss={miss} />
      </div>
      <ChnRulePanel config={config} kinds={kinds} />
    </section>
  );
}
