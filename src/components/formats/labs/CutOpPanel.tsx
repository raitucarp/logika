"use client";

import React, { useState } from "react";
import { Shuffle } from "lucide-react";
import { filter, find, includes } from "lodash-es";
import type { CutLegend, CutLevel, CutOpWords } from "@/data/schema/cuts-lab";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { CutLineSvg } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { opView, type OpKind } from "./cut-op-view";
import { fromValue } from "./cut-real";
import { LAB_STACKS } from "./lab-looks";
import { cut } from "./CutsLabs.styles";

interface CutOpPanelProps {
  readonly kind: OpKind;
  readonly words: CutOpWords;
  readonly levels: CutLevel[];
  readonly legend: CutLegend;
}

const CUT_OP_PANEL = {
  goldStep: { className: cut.step({ tone: "gold" }) },
  waterStep: { className: cut.step({ tone: "water" }) },
} as const;

/** α + β, −α or α × β on the bench: pick the levels, see the result's cut, and take its members apart one by one. */
export function CutOpPanel({ kind, words, levels, legend }: CutOpPanelProps) {
  const offered = filter(levels, ({ id }) => includes(words.levels, id));
  const [aId, setA] = useState(words.start.a);
  const [bId, setB] = useState(words.start.b);
  const [pick, setPick] = useState(0);
  const a = find(offered, { id: aId }) ?? offered[0];
  const b = find(offered, { id: bId }) ?? offered[0];
  if (!a || !b) return null;
  const view = opView(kind, words, fromValue(a.value), fromValue(b.value), pick);
  const choose = (set: (id: string) => void) => (id: string) => {
    set(id);
    setPick(0);
  };

  const secondPicker =
    kind !== "neg" ? (
      <div className={cut.pickerBox()}>
        <CutLevelChips label={words.bLabel} levels={offered} active={[b.id]} onPick={choose(setB)} />
      </div>
    ) : null;
  const sampleNote = view.sample ? <RichLine className={CUT_OP_PANEL.goldStep.className} text={view.sample} /> : null;
  const nextSample = () => setPick((p) => p + 1);
  const edgeNote = view.edge ? <RichLine className={cut.step()} text={view.edge} /> : null;
  const isOnlySample = view.count < 2;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips label={words.aLabel} levels={offered} active={[a.id]} onPick={choose(setA)} />
        </div>
        {secondPicker}
      </div>
      <div className={cut.board()}>
        <CutLineSvg rows={view.rows} marks={view.marks} />
      </div>
      <CutLegendRow legend={legend} />
      <RichLine className={CUT_OP_PANEL.waterStep.className} text={view.result} />
      {sampleNote}
      <LabAction icon={Shuffle} label={words.nextLabel} onClick={nextSample} disabled={isOnlySample} />
      {edgeNote}
      <RichLine className={cut.note()} text={words.note} />
    </div>
  );
}
