"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { ChnChainConfig, ChnDrawCopy, ChnMember, ChnNames } from "@/data/schema/chains-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { ChnChainEditor } from "./ChnChainEditor";
import { ChnChainReadout } from "./ChnChainReadout";
import { ChnSwapPanel } from "./ChnSwapPanel";
import { ChnNumberPanel } from "./ChnNumberPanel";
import { traceAll } from "./chn-chain-math";
import { useChnChain } from "./use-chn-chain";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { chn } from "./ChainLabs.styles";

interface ChnChainCardProps {
  readonly config: ChnChainConfig;
  readonly members: ChnMember[];
  readonly names: ChnNames;
  readonly draw: ChnDrawCopy;
}

/** Lab 1 · the chain A → B → C: draw f and g, follow each walk, see g ∘ f as one function, then swap the order. */
export function ChnChainCard({ config, members, names, draw }: ChnChainCardProps) {
  const chain = useChnChain(config.presets);
  const { state } = chain;
  const preset = find(config.presets, { id: state.presetId ?? "" });
  const traced = find(traceAll(state.sets.a, state.f, state.g), { x: state.traced ?? "" }) ?? null;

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
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={chn.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={chn.layout()}>
        <div className={chn.panel()}>
          <ChnChainEditor chain={chain} members={members} names={names} draw={draw} traced={traced} />
          <ChnSwapPanel config={config} state={state} members={members} names={names} />
        </div>
        <ChnChainReadout config={config} state={state} members={members} names={names} onTrace={chain.setTraced} />
      </div>

      <ChnNumberPanel copy={config.numbers} />
    </LabCard>
  );
}
