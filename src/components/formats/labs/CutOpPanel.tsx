"use client";

import React, { useState } from "react";
import { Shuffle } from "lucide-react";
import { filter, find, includes } from "lodash-es";
import type { CutLegend, CutLevel, CutOpWords } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { CutLineSvg } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { opView, type OpKind } from "./cut-op-view";
import { fromValue } from "./cut-real";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

interface CutOpPanelProps {
  readonly kind: OpKind;
  readonly words: CutOpWords;
  readonly levels: CutLevel[];
  readonly legend: CutLegend;
}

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

  const secondPicker = kind !== "neg" ? (
    <div className={cut.pickerBox()}>
      <CutLevelChips label={words.bLabel} levels={offered} active={[b.id]} onPick={choose(setB)} />
    </div>
  ) : null;
  const sampleNote = view.sample ? <p className={cut.step({ tone: "gold" })}><RichMathText text={view.sample} /></p> : null;
  const nextSample = () => setPick((p) => p + 1);
  const edgeNote = view.edge ? <p className={cut.step()}><RichMathText text={view.edge} /></p> : null;
  return (
    <div className="space-y-4">
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips label={words.aLabel} levels={offered} active={[a.id]} onPick={choose(setA)} />
        </div>
        {secondPicker}
      </div>
      <div className={cut.board()}><CutLineSvg rows={view.rows} marks={view.marks} /></div>
      <CutLegendRow legend={legend} />
      <p className={cut.step({ tone: "water" })}><RichMathText text={view.result} /></p>
      {sampleNote}
      <button type="button" onClick={nextSample} disabled={view.count < 2} className={lab.toggle({ outlined: true })}>
        <Shuffle className="mr-1 inline h-3.5 w-3.5" />{words.nextLabel}
      </button>
      {edgeNote}
      <p className={cut.note()}><RichMathText text={words.note} /></p>
    </div>
  );
}
