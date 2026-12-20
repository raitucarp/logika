"use client";

import React from "react";
import { find, map } from "lodash-es";
import type {
  ChainDrawCopy,
  ChainMember,
  ChainNames,
  ChainPropertyConfiguration,
  ChainChainPreset,
} from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChainChainEditor } from "./ChainChainEditor";
import { ChainKindBoard } from "./ChainKindBoard";
import { ChainRulePanel } from "./ChainRulePanel";
import { traceAll } from "./chain-chain-math";
import { chainKinds, collisionWitness, missWitness } from "./chain-property-math";
import { useChainChain } from "./use-chain-chain";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { otherChain } from "./ChainLabs.styles";

interface ChainPropertyCardProps {
  readonly configuration: ChainPropertyConfiguration;
  readonly members: ChainMember[];
  readonly names: ChainNames;
  readonly draw: ChainDrawCopy;
}

/** Lab 2 · what carries over: compose injective / surjective functions and watch the lamps of g ∘ f. */
export function ChainPropertyCard({ configuration, members, names, draw }: ChainPropertyCardProps) {
  const chain = useChainChain(configuration.presets);
  const { state } = chain;
  const preset = find(configuration.presets, { id: state.presetId ?? "" });
  const kinds = chainKinds(state.sets, state.firstAssignment, state.secondAssignment);
  const collision = collisionWitness(kinds, state.firstAssignment);
  const miss = missWitness(state.sets, kinds, state.secondAssignment);
  const traced =
    find(traceAll(state.sets.firstSet, state.firstAssignment, state.secondAssignment), {
      x: state.traced ?? collision?.x ?? "",
    }) ?? null;
  const renderPresetButton = ({ id, label }: ChainChainPreset) => {
    const loadThisPreset = () => chain.loadPreset(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={loadThisPreset}
        className={lab.toggle({ active: state.presetId === id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={otherChain.note()} text={preset.note} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={otherChain.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={otherChain.layout()}>
        <ChainChainEditor chain={chain} members={members} names={names} draw={draw} traced={traced} />
        <ChainKindBoard configuration={configuration} kinds={kinds} collision={collision} miss={miss} />
      </div>
      <ChainRulePanel configuration={configuration} kinds={kinds} />
    </LabCard>
  );
}
