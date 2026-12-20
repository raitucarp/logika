"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { ChnDrawCopy, ChnMember, ChnNames, ChnPropertyConfig } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChnChainEditor } from "./ChnChainEditor";
import { ChnKindBoard } from "./ChnKindBoard";
import { ChnRulePanel } from "./ChnRulePanel";
import { traceAll } from "./chn-chain-math";
import { chainKinds, collisionWitness, missWitness } from "./chn-property-math";
import { useChnChain } from "./use-chn-chain";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnPropertyCardProps {
  readonly config: ChnPropertyConfig;
  readonly members: ChnMember[];
  readonly names: ChnNames;
  readonly draw: ChnDrawCopy;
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

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => chain.loadPreset(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={lab.toggle({ active: state.presetId === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={chn.note()} text={preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={chn.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={chn.layout()}>
        <ChnChainEditor chain={chain} members={members} names={names} draw={draw} traced={traced} />
        <ChnKindBoard config={config} kinds={kinds} collision={collision} miss={miss} />
      </div>
      <ChnRulePanel config={config} kinds={kinds} />
    </LabCard>
  );
}
