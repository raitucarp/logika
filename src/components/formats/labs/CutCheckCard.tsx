"use client";

import React from "react";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CutLineSvg } from "./CutLineSvg";
import { CutCheckList } from "./CutCheckList";
import { CutLegendRow } from "./CutLegendRow";
import { useCutCheck } from "./use-cut-check";
import { checkMarks, fractionOrDash } from "./cut-check-lines";
import { squareCheck } from "./cut-gauge-math";
import { approximateReal, fromValue } from "./cut-real";
import { fill } from "./inverse-math-text";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";
import type { CutRule } from "@/data/schema/cuts-lab-check";
import type { CutCheckCardProps, WhenOutInput, WhenProbeInsideInput } from "./cut-check-card-types";

const CUT_CHECK_CARD = {
  probeLabel: { className: "inline-flex items-center gap-2" },
  probeField: { type: "text", inputMode: "text", className: cut.entry() },
} as const;

const whenUnderWater = () => "water" as const;
const whenBad = () => "plain" as const;
const otherwiseProbeTone = () => "warn" as const;

/**
 * Lab 1 · Nenek Hadija's three tests: propose a set of marks on the gauge by a rule, and see whether it is a cut
 * (non-empty and proper, initial, no maximum), each failure with a concrete witness; type a fraction to probe it.
 */
export function CutCheckCard({ configuration }: CutCheckCardProps) {
  const check = useCutCheck(configuration);
  const { rule, result, probeState } = check;
  const marks = checkMarks(result, check.focus, probeState?.fraction ?? null);
  const level = rule?.kind === "below" && rule.x ? fromValue(rule.x) : null;
  const square =
    level && probeState?.fraction && approximateReal(level) > 0 ? squareCheck(probeState.fraction, level) : null;
  const whenOut = ({ fraction }: WhenOutInput) => fill(configuration.probeOut, { q: fractionOrDash(fraction) });
  const whenTop = ({ fraction }: WhenOutInput) => fill(configuration.probeTop, { q: fractionOrDash(fraction) });
  const whenProbeInside = ({ fraction, up }: WhenProbeInsideInput) =>
    fill(configuration.probeIn, { q: fractionOrDash(fraction), bigger: fractionOrDash(up) });
  const probeLine = match(probeState)
    .with(null, constant(null))
    .with({ kind: "bad" }, constant(configuration.probeBad))
    .with({ kind: "out" }, whenOut)
    .with({ kind: "top" }, whenTop)
    .with({ kind: "in" }, whenProbeInside)
    .exhaustive();
  const renderRuleButton = ({ id, label }: CutRule) => {
    const chooseRule = () => check.pickRule(id);
    const ruleButtonClassName = lab.toggle({ active: id === rule?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={ruleButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const ruleButtons = map(configuration.rules, renderRuleButton);
  const ruleSet = rule ? <FormulaBox className={cut.texBox()} tex={rule.setTex} /> : null;
  const ruleNote = rule ? <RichLine className={cut.note()} text={rule.note} /> : null;
  const changeProbe = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    check.typeProbe(target.value);
  const probeTone = match(probeState?.kind)
    .with("in", whenUnderWater)
    .with("bad", whenBad)
    .otherwise(otherwiseProbeTone);
  const probeClassName = cut.step({ tone: probeTone });
  const squareNote = square ? (
    <>
      {" "}
      <RichMathText
        text={fill(configuration.squareLine, {
          q: fractionOrDash(probeState?.fraction),
          qq: fractionOrDash(square.square),
          n: square.radicand,
          rel: square.relation,
        })}
      />
    </>
  ) : null;
  const probeNote = probeLine ? (
    <p className={probeClassName}>
      <RichMathText text={probeLine} />
      {squareNote}
    </p>
  ) : null;
  const verdictText = fill(result.isCut ? configuration.verdictCut : configuration.verdictNot, {
    set: configuration.setName,
  });
  const setLineRows = [{ name: configuration.setName, set: check.set, tone: "water" }] as const;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.presetsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={cut.row()}>{ruleButtons}</div>
      </LabelledRow>
      {ruleSet}
      {ruleNote}

      <div className={cut.board()}>
        <CutLineSvg rows={setLineRows} marks={marks} />
      </div>
      <CutLegendRow legend={configuration.legend} />

      <p className={lab.label()}>{configuration.focusHint}</p>
      <CutCheckList configuration={configuration} result={result} focus={check.focus} onFocus={check.setFocus} />

      <div className={cut.entryRow()}>
        <label {...CUT_CHECK_CARD.probeLabel}>
          <span className={lab.label()}>{configuration.probeLabel}</span>
          <input
            {...CUT_CHECK_CARD.probeField}
            value={check.probeText}
            placeholder={configuration.probePlaceholder}
            onChange={changeProbe}
          />
        </label>
      </div>
      {probeNote}

      <RichLine className={cut.verdict({ ok: result.isCut })} text={verdictText} />
    </LabCard>
  );
}
