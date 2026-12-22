"use client";

import React, { useState } from "react";
import { PiShuffleBold } from "react-icons/pi";
import { filter, find, includes } from "lodash-es";
import type { CutLegend, CutLevel, CutOperationWords } from "@/data/schema/cuts-lab";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { CutLineSvg } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { operationView, type OperationKind } from "./cut-operation-view";
import { fromValue } from "./cut-real";
import { LAB_STACKS } from "./lab-looks";
import { cut } from "./CutsLabs.styles";

interface CutOperationPanelProps {
  readonly kind: OperationKind;
  readonly words: CutOperationWords;
  readonly levels: CutLevel[];
  readonly legend: CutLegend;
}

const CUT_OPERATION_PANEL = {
  goldStep: { className: cut.step({ tone: "gold" }) },
  waterStep: { className: cut.step({ tone: "water" }) },
} as const;

const increasePick = (current: number) => current + 1;

type SetFunction = (id: string) => void;

/** α + β, −α or α × β on the bench: pick the levels, see the result's cut, and take its members apart one by one. */
export function CutOperationPanel({ kind, words, levels, legend }: CutOperationPanelProps) {
  const isInLevels = ({ id }: CutLevel) => includes(words.levels, id);
  const offered = filter(levels, isInLevels);
  const [firstId, setFirstId] = useState(words.start.first);
  const [secondId, setSecondId] = useState(words.start.second);
  const [pick, setPick] = useState(0);
  const firstLevel = find(offered, { id: firstId }) ?? offered[0];
  const secondLevel = find(offered, { id: secondId }) ?? offered[0];
  if (!firstLevel || !secondLevel) return null;
  const view = operationView(kind, words, fromValue(firstLevel.value), fromValue(secondLevel.value), pick);
  const choose = (set: SetFunction) => (id: string) => {
    set(id);
    setPick(0);
  };

  const secondPicker =
    kind !== "neg" ? (
      <div className={cut.pickerBox()}>
        <CutLevelChips
          label={words.secondLevelLabel}
          levels={offered}
          active={[secondLevel.id]}
          onPick={choose(setSecondId)}
        />
      </div>
    ) : null;
  const sampleNote = view.sample ? (
    <RichLine className={CUT_OPERATION_PANEL.goldStep.className} text={view.sample} />
  ) : null;
  const nextSample = () => setPick(increasePick);
  const edgeNote = view.edge ? <RichLine className={cut.step()} text={view.edge} /> : null;
  const isOnlySample = view.count < 2;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips
            label={words.firstLevelLabel}
            levels={offered}
            active={[firstLevel.id]}
            onPick={choose(setFirstId)}
          />
        </div>
        {secondPicker}
      </div>
      <div className={cut.board()}>
        <CutLineSvg rows={view.rows} marks={view.marks} />
      </div>
      <CutLegendRow legend={legend} />
      <RichLine className={CUT_OPERATION_PANEL.waterStep.className} text={view.result} />
      {sampleNote}
      <LabAction icon={PiShuffleBold} label={words.nextLabel} onClick={nextSample} disabled={isOnlySample} />
      {edgeNote}
      <RichLine className={cut.note()} text={words.note} />
    </div>
  );
}
