"use client";

import React, { useMemo, useState } from "react";
import { find } from "lodash-es";
import type { InverseMember, InverseProofConfiguration } from "@/data/schema/inverses-lab";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { InverseProofChain } from "./InverseProofChain";
import { fill, nameOf } from "./inverse-math-text";
import { mapOf, toTable } from "./inverse-map";
import { CHAIN_KEYS, chainFacts, chainSteps, cycleAt } from "./inverse-proof-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { inverse } from "./InversesLabs.styles";
import { type ProofState, ProofButtons, SpellingTable } from "./InverseProofCard-parts";

interface InverseProofCardProps {
  readonly configuration: InverseProofConfiguration;
  readonly signs: InverseMember[];
  readonly spellings: InverseMember[];
}

/** Lab 2: Baso's left inverse g and Daeng Mappe's right inverse h, compared row by row along the proof that g = h. */
export function InverseProofCard({ configuration, signs, spellings }: InverseProofCardProps) {
  const map = useMemo(() => mapOf(configuration.table), [configuration.table]);
  const table = useMemo(() => toTable(map.spellings, configuration.table.back), [map, configuration.table.back]);
  const fresh = (): ProofState => ({
    rightInverse: toTable(map.spellings, configuration.other),
    focus: map.spellings[0] ?? "",
    shown: 1,
  });
  const [state, setState] = useState<ProofState>(fresh);
  const facts = chainFacts(map, table, state.rightInverse, state.focus);
  const steps = chainSteps(facts);
  const differ = (y: string) => table[y] !== state.rightInverse[y];
  const firstDifference = find(map.spellings, differ);
  const summary =
    firstDifference === undefined
      ? configuration.agreeAll
      : fill(configuration.disagree, { y: firstDifference, yName: nameOf(spellings, firstDifference) });

  const focusOn = (y: string) => {
    const updateFocusAndShown = (previous: ProofState) => ({
      ...previous,
      focus: y,
      shown: previous.focus === y ? previous.shown : 1,
    });
    return setState(updateFocusAndShown);
  };
  const cycle = (y: string) => {
    const updateState = (previous: ProofState) => ({
      ...previous,
      focus: y,
      rightInverse: cycleAt(map.signs, previous.rightInverse, y),
      shown: 1,
    });
    return setState(updateState);
  };
  const next = () => {
    const updateShown = (previous: ProofState) => ({
      ...previous,
      shown: Math.min(CHAIN_KEYS.length, previous.shown + 1),
    });
    return setState(updateShown);
  };

  const restartProof = () => setState(fresh());
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <SpellingTable
            inverseMap={map}
            focusOn={focusOn}
            cycle={cycle}
            state={state}
            leftInverse={table}
            differ={differ}
            spellings={spellings}
            signs={signs}
            configuration={configuration}
          />
          <p className={prop.graphHint()}>{configuration.editHint}</p>
          <RichLine className={inverse.verdict({ ok: firstDifference === undefined })} text={summary} />
        </div>

        <div className={prop.panel()}>
          <span className={LAB_LOOKS.smallCapsLabel}>
            <RichMathText
              text={fill(configuration.chainTitle, { y: state.focus, yName: nameOf(spellings, state.focus) })}
            />
          </span>
          <InverseProofChain
            configuration={configuration}
            facts={facts}
            steps={steps}
            shown={state.shown}
            signs={signs}
            spellings={spellings}
          />
          <ProofButtons next={next} state={state} configuration={configuration} restartProof={restartProof} />
        </div>
      </div>
      <RichLine className={prop.note()} text={configuration.closing} />
    </LabCard>
  );
}
