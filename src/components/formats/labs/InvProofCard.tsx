"use client";

import React, { useMemo, useState } from "react";
import { find } from "lodash-es";
import type { InvMember, InvProofConfig } from "@/data/schema/inverses-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { InvProofChain } from "./InvProofChain";
import { fill, mapOf, nameOf, toTable } from "./inv-math";
import { CHAIN_KEYS, chainFacts, chainSteps, cycleAt } from "./inv-proof-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { inv } from "./InversesLabs.styles";
import { type ProofState, ProofButtons, SpellingTable } from "./InvProofCard-parts";

interface InvProofCardProps {
  readonly config: InvProofConfig;
  readonly signs: InvMember[];
  readonly spellings: InvMember[];
}

/** Lab 2: Baso's left inverse g and Daeng Mappe's right inverse h, compared row by row along the proof that g = h. */
export function InvProofCard({ config, signs, spellings }: InvProofCardProps) {
  const m = useMemo(() => mapOf(config.table), [config.table]);
  const g = useMemo(() => toTable(m.spellings, config.table.back), [m, config.table.back]);
  const fresh = (): ProofState => ({ h: toTable(m.spellings, config.other), focus: m.spellings[0] ?? "", shown: 1 });
  const [state, setState] = useState<ProofState>(fresh);
  const facts = chainFacts(m, g, state.h, state.focus);
  const steps = chainSteps(facts);
  const differ = (y: string) => g[y] !== state.h[y];
  const firstDiff = find(m.spellings, differ);
  const summary = firstDiff === undefined ? config.agreeAll : fill(config.disagree, { y: firstDiff, yName: nameOf(spellings, firstDiff) });

  const focusOn = (y: string) => setState((s) => ({ ...s, focus: y, shown: s.focus === y ? s.shown : 1 }));
  const cycle = (y: string) => setState((s) => ({ ...s, focus: y, h: cycleAt(m.signs, s.h, y), shown: 1 }));
  const next = () => setState((s) => ({ ...s, shown: Math.min(CHAIN_KEYS.length, s.shown + 1) }));

  const restartProof = () => setState(fresh());
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <SpellingTable
            m={m}
            focusOn={focusOn}
            cycle={cycle}
            state={state}
            g={g}
            differ={differ}
            spellings={spellings}
            signs={signs}
            config={config}
          />
          <p className={prop.graphHint()}>{config.editHint}</p>
          <RichLine className={inv.verdict({ ok: firstDiff === undefined })} text={summary} />
        </div>

        <div className={prop.panel()}>
          <span className={LAB_LOOKS.smallCapsLabel}>
            <RichMathText text={fill(config.chainTitle, { y: state.focus, yName: nameOf(spellings, state.focus) })} />
          </span>
          <InvProofChain config={config} facts={facts} steps={steps} shown={state.shown} signs={signs} spellings={spellings} />
          <ProofButtons next={next} state={state} config={config} restartProof={restartProof} />
        </div>
      </div>
      <RichLine className={prop.note()} text={config.closing} />
    </LabCard>
  );
}
