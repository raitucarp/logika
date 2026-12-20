"use client";

import React from "react";
import { map } from "lodash-es";
import type { InverseMember, InverseProofConfiguration } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { nameOf, texOf } from "./inverse-math-text";
import { type Table, type InverseMap } from "./inverse-map";
import { CHAIN_KEYS } from "./inverse-proof-math";
import { LAB_BUTTONS } from "./lab-looks";
import { lab } from "./lab.styles";
import { inverse } from "./InversesLabs.styles";

export interface ProofState {
  readonly rightInverse: Table;
  readonly focus: string;
  readonly shown: number;
}

const INVERSE_PROOF_CARD_NEXT_BUTTON = {
  type: BUTTON_TYPE,
  className: lab.toggle({ active: true, shape: "pill", className: "disabled:cursor-not-allowed disabled:opacity-40" }),
} as const;

interface ProofButtonsProps {
  readonly next: () => void;
  readonly state: ProofState;
  readonly configuration: InverseProofConfiguration;
  readonly restartProof: () => void;
}

/** Show the next step of the proof, or start again. */
export function ProofButtons({ next, state, configuration, restartProof }: ProofButtonsProps) {
  return (
    <div className={inverse.buttons()}>
      <button {...INVERSE_PROOF_CARD_NEXT_BUTTON} onClick={next} disabled={state.shown >= CHAIN_KEYS.length}>
        {configuration.nextLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={restartProof} className={LAB_BUTTONS.outlined}>
        {configuration.resetLabel}
      </button>
    </div>
  );
}

interface SpellingTableProps {
  readonly inverseMap: InverseMap;
  readonly focusOn: (y: string) => void;
  readonly cycle: (y: string) => void;
  readonly state: ProofState;
  readonly leftInverse: Table;
  readonly differ: (y: string) => boolean;
  readonly spellings: InverseMember[];
  readonly signs: InverseMember[];
  readonly configuration: InverseProofConfiguration;
}

interface SpellingRowProps {
  readonly focusOn: (y: string) => void;
  readonly y: string;
  readonly cycle: (y: string) => void;
  readonly state: ProofState;
  readonly cell: (id: string | undefined) => React.JSX.Element;
  readonly leftInverse: Table;
  readonly differ: (y: string) => boolean;
  readonly spellings: InverseMember[];
}

/** One spelling with its two values to choose. */
function SpellingRow({ focusOn, y, cycle, state, cell, leftInverse, differ, spellings }: SpellingRowProps) {
  const focusThis = () => focusOn(y);
  const cycleThis = () => cycle(y);
  return (
    <tr>
      <td className={inverse.td({ focus: y === state.focus })}>
        <button type={BUTTON_TYPE} onClick={focusThis} className={inverse.rowButton({ active: y === state.focus })}>
          {y}
        </button>
      </td>
      <td className={inverse.td({ focus: y === state.focus })}>{cell(leftInverse[y])}</td>
      <td className={inverse.td({ focus: y === state.focus })}>
        <button
          type={BUTTON_TYPE}
          onClick={cycleThis}
          className={inverse.cellButton({ differ: differ(y) })}
          aria-label={nameOf(spellings, y)}
        >
          {cell(state.rightInverse[y])}
        </button>
      </td>
    </tr>
  );
}

/** What g and h give at each spelling. */
export function SpellingTable({
  inverseMap,
  focusOn,
  cycle,
  state,
  leftInverse,
  differ,
  spellings,
  signs,
  configuration,
}: SpellingTableProps) {
  const cell = (id: string | undefined) => <MathTex tex={texOf(signs, id)} />;
  const renderSpellingRow = (y: string) => (
    <SpellingRow
      key={y}
      focusOn={focusOn}
      y={y}
      cycle={cycle}
      state={state}
      cell={cell}
      leftInverse={leftInverse}
      differ={differ}
      spellings={spellings}
    />
  );
  const spellingRows = map(inverseMap.spellings, renderSpellingRow);
  return (
    <table className={inverse.table()}>
      <thead>
        <tr>
          <th className={inverse.th()}>{configuration.spellingHead}</th>
          <th className={inverse.th()}>
            <RichMathText text={configuration.leftCopyLabel} />
          </th>
          <th className={inverse.th()}>
            <RichMathText text={configuration.rightCopyLabel} />
          </th>
        </tr>
      </thead>
      <tbody>{spellingRows}</tbody>
    </table>
  );
}
