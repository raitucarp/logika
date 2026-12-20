"use client";

import React from "react";
import { map } from "lodash-es";
import type { InvMember, InvProofConfig } from "@/data/schema/inverses-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { nameOf, texOf, type Table, type InvMap } from "./inv-math";
import { CHAIN_KEYS } from "./inv-proof-math";
import { LAB_BUTTONS } from "./lab-looks";
import { lab } from "./lab.styles";
import { inv } from "./InversesLabs.styles";

export interface ProofState {
  readonly h: Table;
  readonly focus: string;
  readonly shown: number;
}

const INV_PROOF_CARD_NEXT_BUTTON = {
  type: BUTTON_TYPE,
  className: lab.toggle({ active: true, shape: "pill", className: "disabled:cursor-not-allowed disabled:opacity-40" }),
} as const;

interface ProofButtonsProps {
  readonly next: () => void;
  readonly state: ProofState;
  readonly config: InvProofConfig;
  readonly restartProof: () => void;
}

/** Show the next step of the proof, or start again. */
export function ProofButtons({ next, state, config, restartProof }: ProofButtonsProps) {
  return (
    <div className={inv.buttons()}>
      <button {...INV_PROOF_CARD_NEXT_BUTTON} onClick={next} disabled={state.shown >= CHAIN_KEYS.length}>
        {config.nextLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={restartProof} className={LAB_BUTTONS.outlined}>
        {config.resetLabel}
      </button>
    </div>
  );
}

interface SpellingTableProps {
  readonly m: InvMap;
  readonly focusOn: (y: string) => void;
  readonly cycle: (y: string) => void;
  readonly state: ProofState;
  readonly g: Table;
  readonly differ: (y: string) => boolean;
  readonly spellings: InvMember[];
  readonly signs: InvMember[];
  readonly config: InvProofConfig;
}

interface SpellingRowProps {
  readonly focusOn: (y: string) => void;
  readonly y: string;
  readonly cycle: (y: string) => void;
  readonly state: ProofState;
  readonly cell: (id: string | undefined) => React.JSX.Element;
  readonly g: Table;
  readonly differ: (y: string) => boolean;
  readonly spellings: InvMember[];
}

/** One spelling with its two values to choose. */
function SpellingRow({ focusOn, y, cycle, state, cell, g, differ, spellings }: SpellingRowProps) {
  const focusThis = () => focusOn(y);
  const cycleThis = () => cycle(y);
  return (
    <tr>
      <td className={inv.td({ focus: y === state.focus })}>
        <button type={BUTTON_TYPE} onClick={focusThis} className={inv.rowButton({ active: y === state.focus })}>
          {y}
        </button>
      </td>
      <td className={inv.td({ focus: y === state.focus })}>{cell(g[y])}</td>
      <td className={inv.td({ focus: y === state.focus })}>
        <button type={BUTTON_TYPE} onClick={cycleThis} className={inv.cellButton({ differ: differ(y) })} aria-label={nameOf(spellings, y)}>
          {cell(state.h[y])}
        </button>
      </td>
    </tr>
  );
}

/** What g and h give at each spelling. */
export function SpellingTable({ m, focusOn, cycle, state, g, differ, spellings, signs, config }: SpellingTableProps) {
  const cell = (id: string | undefined) => <MathTex tex={texOf(signs, id)} />;
  const spellingRows = map(m.spellings, (y) => (
    <SpellingRow key={y} focusOn={focusOn} y={y} cycle={cycle} state={state} cell={cell} g={g} differ={differ} spellings={spellings} />
  ));
  return (
    <table className={inv.table()}>
      <thead>
        <tr>
          <th className={inv.th()}>{config.spellingHead}</th>
          <th className={inv.th()}>
            <RichMathText text={config.leftCopyLabel} />
          </th>
          <th className={inv.th()}>
            <RichMathText text={config.rightCopyLabel} />
          </th>
        </tr>
      </thead>
      <tbody>{spellingRows}</tbody>
    </table>
  );
}
