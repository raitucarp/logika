"use client";

import React, { useState } from "react";
import { find, includes, map, size } from "lodash-es";
import { match, P } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EquivalenceRemainderBins } from "./EquivalenceRemainderBins";
import { congruenceTex, differenceTex, remainder, remainderBins, sameRemainder } from "./equivalence-modulo-math";
import { classTex, fillSlots } from "./equivalence-format";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";
import type {
  DivisorSliderProps,
  EquivalenceRemainderCardProps,
  RemainderVerdict,
} from "./equivalence-remainder-card-types";

const EQUIVALENCE_REMAINDER_CARD_QUOTIENT_HINT = {
  className: equivalence.graphHint({ className: "flex-1 text-left" }),
} as const;

/** Choose the divisor n. */
function DivisorSlider({ divisor, configuration, changeDivisor }: DivisorSliderProps) {
  const modulusTex = `n = ${divisor}`;
  return (
    <LabelledRow className={equivalence.sliderRow()} label={configuration.sliderLabel}>
      <input
        type={RANGE_TYPE}
        min={configuration.minModulus}
        max={configuration.maxModulus}
        value={divisor}
        onChange={changeDivisor}
        className={equivalence.slider()}
        aria-label={configuration.sliderLabel}
      />
      <span className={equivalence.modulusValue()}>
        <MathTex tex={modulusTex} />
      </span>
    </LabelledRow>
  );
}

const isSizeAboveTwo = (currentPicks: number[]) => size(currentPicks) >= 2;
const renderVerdictLine = (tex: string) => <FormulaBox key={tex} className={equivalence.relationBox()} tex={tex} />;

/** Lab 2: "same remainder on division by n" sorts a window of ℕ into exactly n bins. */
export function EquivalenceRemainderCard({ configuration }: EquivalenceRemainderCardProps) {
  const [divisor, setDivisor] = useState(configuration.startModulus);
  const [picked, setPicked] = useState<number[]>([]);
  const bins = remainderBins(configuration.windowSize, divisor);
  const cycle = find(configuration.cycles, { modulus: divisor });

  const pick = (x: number) => {
    const updatePicked = (previous: number[]) => {
      const isInCurrentPicks = (currentPicks: number[]) => includes(currentPicks, x);
      const whenInCurrentPicks = (currentPicks: number[]) => {
        const isNotX = (pickedNumber: number) => pickedNumber !== x;
        return currentPicks.filter(isNotX);
      };
      const whenSizeAboveTwo = () => [x];
      const otherwiseAppendNumber = (currentPicks: number[]) => [...currentPicks, x];
      return match(previous)
        .when(isInCurrentPicks, whenInCurrentPicks)
        .when(isSizeAboveTwo, whenSizeAboveTwo)
        .otherwise(otherwiseAppendNumber);
    };
    return setPicked(updatePicked);
  };

  const classOfTex = (x: number) => classTex(x, [...bins[remainder(x, divisor)], "\\dots"], String(divisor));
  const whenNumberAndNumber = ([x, y]: [number, number]): RemainderVerdict => {
    const isSame = sameRemainder(x, y, divisor);
    const slots = { x, y, n: divisor, r: remainder(x, divisor), s: remainder(y, divisor) };
    return {
      tone: isSame ? "same" : "different",
      lines: [congruenceTex(x, y, divisor), differenceTex(x, y, divisor), classOfTex(x), classOfTex(y)],
      note: fillSlots(isSame ? configuration.sameNote : configuration.differentNote, slots),
    };
  };
  const whenSingleNumber = ([x]: [number]): RemainderVerdict => ({
    tone: "idle",
    lines: [classOfTex(x)],
    note: configuration.pickHint,
  });
  const otherwiseVerdict = (): RemainderVerdict => ({ tone: "idle", lines: [], note: configuration.pickHint });

  const verdict = match(picked)
    .returnType<RemainderVerdict>()
    .with([P.number, P.number], whenNumberAndNumber)
    .with([P.number], whenSingleNumber)
    .otherwise(otherwiseVerdict);

  const cycleBadge = cycle ? <span className={LAB_BADGES.hint}>{cycle.label}</span> : null;
  const changeDivisor = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    setDivisor(Number(target.value));
  const verdictLines = map(verdict.lines, renderVerdictLine);
  const clearPicked = () => setPicked([]);

  const quotientTex = `\\left| \\mathbb{N} / {\\equiv_{${divisor}}} \\right| = ${divisor}`;
  const binNames = cycle?.binNames ?? [];
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.gold}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        {cycleBadge}
      </div>

      <DivisorSlider divisor={divisor} configuration={configuration} changeDivisor={changeDivisor} />

      <EquivalenceRemainderBins
        bins={bins}
        divisor={divisor}
        binPrefix={configuration.binPrefix}
        binNames={binNames}
        picked={picked}
        onPick={pick}
      />

      <div className={equivalence.verdict({ tone: verdict.tone })}>
        {verdictLines}
        <RichLine text={verdict.note} />
      </div>

      <div className={equivalence.row()}>
        <p {...EQUIVALENCE_REMAINDER_CARD_QUOTIENT_HINT}>
          <MathTex tex={quotientTex} /> <RichMathText text={fillSlots(configuration.countNote, { n: divisor })} />
        </p>
        <button type={BUTTON_TYPE} onClick={clearPicked} className={LAB_BUTTONS.outlined}>
          {configuration.resetLabel}
        </button>
      </div>
    </section>
  );
}
