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
  kind: OpKind;
  words: CutOpWords;
  levels: CutLevel[];
  legend: CutLegend;
}

/** α + β, −α or α × β on the bench: pick the levels, see the result's cut, and take its members apart one by one. */
export function CutOpPanel({ kind, words, levels, legend }: CutOpPanelProps) {
  const offered = filter(levels, (l) => includes(words.levels, l.id));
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

  return (
    <div className="space-y-4">
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips label={words.aLabel} levels={offered} active={[a.id]} onPick={choose(setA)} />
        </div>
        {kind !== "neg" && (
          <div className={cut.pickerBox()}>
            <CutLevelChips label={words.bLabel} levels={offered} active={[b.id]} onPick={choose(setB)} />
          </div>
        )}
      </div>
      <div className={cut.board()}><CutLineSvg rows={view.rows} marks={view.marks} /></div>
      <CutLegendRow legend={legend} />
      <p className={cut.step({ tone: "water" })}><RichMathText text={view.result} /></p>
      {view.sample && <p className={cut.step({ tone: "gold" })}><RichMathText text={view.sample} /></p>}
      <button type="button" onClick={() => setPick((p) => p + 1)} disabled={view.count < 2} className={lab.toggle({ outlined: true })}>
        <Shuffle className="mr-1 inline h-3.5 w-3.5" />{words.nextLabel}
      </button>
      {view.edge && <p className={cut.step()}><RichMathText text={view.edge} /></p>}
      <p className={cut.note()}><RichMathText text={words.note} /></p>
    </div>
  );
}
