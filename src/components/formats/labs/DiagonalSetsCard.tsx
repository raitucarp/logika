"use client";

import React, { useState } from "react";
import { PiFastForwardBold, PiArrowCounterClockwiseBold, PiSkipForwardBold } from "react-icons/pi";
import { find, map, size } from "lodash-es";
import type { DiagonalNames, DiagonalSetsConfiguration, DiagonalSetsModeId } from "@/data/schema/diagonal-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { DiagonalSetsArray } from "./DiagonalSetsArray";
import { DiagonalSetsReadout } from "./DiagonalSetsReadout";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { diagonal } from "./DiagonalLabs.styles";
import type { DiagonalSetsMode } from "@/data/schema/diagonal-lab-sets";

interface SetsState {
  readonly modeId: DiagonalSetsModeId;
  readonly asked: number;
  readonly picked: number | null;
}

const updateAskedAndPicked = (previous: SetsState) => ({ ...previous, asked: 0, picked: null });

interface DiagonalSetsCardProps {
  readonly configuration: DiagonalSetsConfiguration;
  readonly names: DiagonalNames;
}

/**
 * Lab 2 · the same trick without a songbook. A song is also the set of beats it strikes, so a list of sets
 * Z_1, Z_2, … gets Z̄ = {n : n ∉ Z_n} by asking each row about its own number. Two variants from the
 * problems: ℘(ℕ) counted from 0, and functions ℤ⁺ → ℤ⁺ with f̄(n) = f_n(n) + 1.
 */
export function DiagonalSetsCard({ configuration, names }: DiagonalSetsCardProps) {
  const [state, setState] = useState<SetsState>({
    modeId: configuration.modes[0]?.id ?? "posInt",
    asked: 0,
    picked: null,
  });
  const mode = find(configuration.modes, { id: state.modeId }) ?? configuration.modes[0];
  if (!mode) return null;
  const rows = size(mode.rows);
  const hasValues = mode.id === "fun";

  const choose = (modeId: DiagonalSetsModeId) => setState({ modeId, asked: 0, picked: null });
  const ask = () => {
    const askNextRow = (previous: SetsState) => ({ ...previous, asked: Math.min(rows, previous.asked + 1) });
    return setState(askNextRow);
  };
  const askAll = () => {
    const askEveryRow = (previous: SetsState) => ({ ...previous, asked: rows });
    return setState(askEveryRow);
  };
  const reset = () => setState(updateAskedAndPicked);
  const pick = (rowNumber: number) => {
    const updatePicked = (previous: SetsState) => ({
      ...previous,
      picked: previous.picked === rowNumber ? null : rowNumber,
    });
    return setState(updatePicked);
  };
  const renderModeTab = ({ id, label }: DiagonalSetsMode) => {
    const chooseThisMode = () => choose(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisMode}
        className={lab.segmentItem({ active: id === state.modeId })}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const modeTabs = map(configuration.modes, renderModeTab);
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={LAB_LOOKS.wrappingSegment}>{modeTabs}</div>
      <FormulaBox className={diagonal.texBox()} tex={mode.ruleTex} />

      <div className={diagonal.layout()}>
        <div className={diagonal.panel()}>
          <DiagonalSetsArray
            mode={mode}
            hasValues={hasValues}
            asked={state.asked}
            picked={state.picked}
            onPick={pick}
            unknownMark={names.unknownMark}
          />
          <div className={diagonal.row()}>
            <button type={BUTTON_TYPE} onClick={ask} disabled={state.asked >= rows} className={LAB_BUTTONS.main}>
              <PiSkipForwardBold className={LAB_LOOKS.leadingIcon} />
              <RichMathText text={configuration.askLabel} />
            </button>
            <LabAction icon={PiFastForwardBold} label={configuration.askAllLabel} onClick={askAll} />
            <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={reset} />
          </div>
        </div>
        <DiagonalSetsReadout
          configuration={configuration}
          mode={mode}
          hasValues={hasValues}
          asked={state.asked}
          picked={state.picked}
        />
      </div>
    </LabCard>
  );
}
