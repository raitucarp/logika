"use client";

import React, { useState } from "react";
import { compact, filter, find, includes } from "lodash-es";
import type { CutEmbedWords, CutLegend, CutLevel } from "@/data/schema/cuts-lab";
import { RichLine } from "./RichLine";
import { CutLineSvg, type CutMark } from "./CutLineSvg";
import { CutLevelChips } from "./CutLevelChips";
import { CutLegendRow } from "./CutLegendRow";
import { add, otherCompare, fractionText, type Fraction } from "./cut-fraction";
import { fromValue, rational } from "./cut-real";
import { below, between } from "./cut-set";
import { fill } from "./inverse-math-text";
import { LAB_STACKS } from "./lab-looks";
import { cut } from "./CutsLabs.styles";

const createMark = (row: number, at: Fraction | null, tone: CutMark["tone"]): CutMark | null => (at ? { row, at, text: fractionText(at), tone } : null);

const CUT_EMBED_PANEL = {
  waterStep: { className: cut.step({ tone: "water" }) },
  goldStep: { className: cut.step({ tone: "gold" }) },
} as const;

interface CutEmbedPanelProps {
  readonly words: CutEmbedWords;
  readonly levels: CutLevel[];
  readonly legend: CutLegend;
}

/** The embedding p ↦ p_ℝ: the mark p itself stays dry, order is kept (the mark p tells p_ℝ and q_ℝ apart), sums are kept. */
export function CutEmbedPanel({ words, levels, legend }: CutEmbedPanelProps) {
  const isOfferedLevel = ({ id, value }: CutLevel) => includes(words.levels, id) && !value.surd;
  const offered = filter(levels, isOfferedLevel);
  const [firstId, setFirstId] = useState(offered[0]?.id ?? "");
  const [secondId, setSecondId] = useState(offered[1]?.id ?? offered[0]?.id ?? "");
  const firstOffer = find(offered, { id: firstId }) ?? offered[0];
  const secondOffer = find(offered, { id: secondId }) ?? offered[0];
  if (!firstOffer || !secondOffer) return null;
  const firstFraction = fromValue(firstOffer.value).rationalPart;
  const secondFraction = fromValue(secondOffer.value).rationalPart;
  const near = between(rational(add(firstFraction, { numerator: -1, denominator: 2 })), rational(firstFraction));
  const order = otherCompare(firstFraction, secondFraction);
  const [lowerFraction, higherFraction] =
    order <= 0 ? [firstFraction, secondFraction] : [secondFraction, firstFraction];
  const point = fractionText(firstFraction);
  const secondText = fractionText(secondFraction);
  const rows = [
    { name: point, sub: words.sub, set: below(rational(firstFraction)), tone: "slate" as const },
    { name: secondText, sub: words.sub, set: below(rational(secondFraction)), tone: "water" as const },
  ];
  const marks = compact([
    createMark(0, firstFraction, "coral"),
    createMark(0, near, "water"),
    order === 0 ? null : createMark(order < 0 ? 1 : 0, lowerFraction, "gold"),
  ]);
  const compare =
    order === 0
      ? fill(words.sameLine, { p: point })
      : fill(words.lessLine, { p: fractionText(lowerFraction), q: fractionText(higherFraction) });

  const selfText = fill(words.selfLine, { p: point, near: near ? fractionText(near) : "" });
  return (
    <div className={LAB_STACKS.widest}>
      <div className={cut.pickers()}>
        <div className={cut.pickerBox()}>
          <CutLevelChips
            label={words.firstFractionLabel}
            levels={offered}
            active={[firstOffer.id]}
            onPick={setFirstId}
          />
        </div>
        <div className={cut.pickerBox()}>
          <CutLevelChips
            label={words.secondFractionLabel}
            levels={offered}
            active={[secondOffer.id]}
            onPick={setSecondId}
          />
        </div>
      </div>
      <div className={cut.board()}>
        <CutLineSvg rows={rows} marks={marks} />
      </div>
      <CutLegendRow legend={legend} />
      <RichLine className={CUT_EMBED_PANEL.waterStep.className} text={selfText} />
      <RichLine className={CUT_EMBED_PANEL.goldStep.className} text={compare} />
      <RichLine
        className={cut.step()}
        text={fill(words.sumLine, { p: point, q: secondText, s: fractionText(add(firstFraction, secondFraction)) })}
      />
    </div>
  );
}
