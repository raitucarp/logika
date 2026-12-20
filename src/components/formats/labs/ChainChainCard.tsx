"use client";

import React from "react";
import { find, map } from "lodash-es";
import type {
  ChainChainConfiguration,
  ChainDrawCopy,
  ChainMember,
  ChainNames,
  ChainChainPreset,
} from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChainChainEditor } from "./ChainChainEditor";
import { ChainChainReadout } from "./ChainChainReadout";
import { ChainSwapPanel } from "./ChainSwapPanel";
import { ChainNumberPanel } from "./ChainNumberPanel";
import { traceAll } from "./chain-chain-math";
import { useChainChain } from "./use-chain-chain";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { otherChain } from "./ChainLabs.styles";

interface ChainChainCardProps {
  readonly configuration: ChainChainConfiguration;
  readonly members: ChainMember[];
  readonly names: ChainNames;
  readonly draw: ChainDrawCopy;
}

/** Lab 1 · the chain A → B → C: draw f and g, follow each walk, see g ∘ f as one function, then swap the order. */
export function ChainChainCard({ configuration, members, names, draw }: ChainChainCardProps) {
  const chain = useChainChain(configuration.presets);
  const { state } = chain;
  const preset = find(configuration.presets, { id: state.presetId ?? "" });
  const traced =
    find(traceAll(state.sets.firstSet, state.firstAssignment, state.secondAssignment), { x: state.traced ?? "" }) ??
    null;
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
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={otherChain.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={otherChain.layout()}>
        <div className={otherChain.panel()}>
          <ChainChainEditor chain={chain} members={members} names={names} draw={draw} traced={traced} />
          <ChainSwapPanel configuration={configuration} state={state} members={members} names={names} />
        </div>
        <ChainChainReadout
          configuration={configuration}
          state={state}
          members={members}
          names={names}
          onTrace={chain.setTraced}
        />
      </div>

      <ChainNumberPanel copy={configuration.numbers} />
    </LabCard>
  );
}
