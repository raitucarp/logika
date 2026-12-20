"use client";

import React, { useState } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { find, map, size } from "lodash-es";
import type { DgnNames, DgnSetsConfig, DgnSetsModeId } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { DgnSetsArray } from "./DgnSetsArray";
import { DgnSetsReadout } from "./DgnSetsReadout";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { dgn } from "./DiagonalLabs.styles";

interface SetsState {
  readonly modeId: DgnSetsModeId;
  readonly asked: number;
  readonly picked: number | null;
}

/**
 * Lab 2 · the same trick without a songbook. A song is also the set of beats it strikes, so a list of sets
 * Z_1, Z_2, … gets Z̄ = {n : n ∉ Z_n} by asking each row about its own number. Two variants from the
 * problems: ℘(ℕ) counted from 0, and functions ℤ⁺ → ℤ⁺ with f̄(n) = f_n(n) + 1.
 */
export function DgnSetsCard({ config, names }: { readonly config: DgnSetsConfig; readonly names: DgnNames }) {
  const [state, setState] = useState<SetsState>({ modeId: config.modes[0]?.id ?? "posInt", asked: 0, picked: null });
  const mode = find(config.modes, { id: state.modeId }) ?? config.modes[0];
  if (!mode) return null;
  const rows = size(mode.rows);
  const hasValues = mode.id === "fun";

  const choose = (modeId: DgnSetsModeId) => setState({ modeId, asked: 0, picked: null });
  const ask = () => setState((s) => ({ ...s, asked: Math.min(rows, s.asked + 1) }));
  const askAll = () => setState((s) => ({ ...s, asked: rows }));
  const reset = () => setState((s) => ({ ...s, asked: 0, picked: null }));
  const pick = (k: number) => setState((s) => ({ ...s, picked: s.picked === k ? null : k }));

  const modeTabs = map(config.modes, ({ id, label }) => {
    const chooseThisMode = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisMode} className={lab.segmentItem({ active: id === state.modeId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <div className={LAB_LOOKS.wrappingSegment}>{modeTabs}</div>
      <FormulaBox className={dgn.texBox()} tex={mode.ruleTex} />

      <div className={dgn.layout()}>
        <div className={dgn.panel()}>
          <DgnSetsArray
            mode={mode}
            hasValues={hasValues}
            asked={state.asked}
            picked={state.picked}
            onPick={pick}
            unknownMark={names.unknownMark}
          />
          <div className={dgn.row()}>
            <button type={BUTTON_TYPE} onClick={ask} disabled={state.asked >= rows} className={LAB_BUTTONS.main}>
              <StepForward className={LAB_LOOKS.leadingIcon} />
              <RichMathText text={config.askLabel} />
            </button>
            <LabAction icon={FastForward} label={config.askAllLabel} onClick={askAll} />
            <LabAction icon={RotateCcw} label={config.resetLabel} onClick={reset} />
          </div>
        </div>
        <DgnSetsReadout config={config} mode={mode} hasValues={hasValues} asked={state.asked} picked={state.picked} />
      </div>
    </LabCard>
  );
}
