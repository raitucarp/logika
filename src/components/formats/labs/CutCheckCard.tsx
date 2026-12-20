"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfig } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { CutLineSvg } from "./CutLineSvg";
import { CutCheckList } from "./CutCheckList";
import { CutLegendRow } from "./CutLegendRow";
import { useCutCheck } from "./use-cut-check";
import { checkMarks, ft } from "./cut-check-lines";
import { squareCheck } from "./cut-gauge-math";
import { approxReal, fromValue } from "./cut-real";
import { fill } from "./inv-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

const CUT_CHECK_CARD = {
  probeLabel: { className: "inline-flex items-center gap-2" },
  probeField: { type: "text", inputMode: "text", className: cut.entry() },
} as const;

/**
 * Lab 1 · Nenek Hadija's three tests: propose a set of marks on the gauge by a rule, and see whether it is a cut
 * (non-empty and proper, initial, no maximum), each failure with a concrete witness; type a fraction to probe it.
 */
export function CutCheckCard({ config }: { readonly config: CutCheckConfig }) {
  const chk = useCutCheck(config);
  const { rule, result, probeState } = chk;
  const marks = checkMarks(result, chk.focus, probeState?.q ?? null);
  const level = rule?.kind === "below" && rule.x ? fromValue(rule.x) : null;
  const square = level && probeState?.q && approxReal(level) > 0 ? squareCheck(probeState.q, level) : null;
  const probeLine = match(probeState)
    .with(null, () => null)
    .with({ kind: "bad" }, () => config.probeBad)
    .with({ kind: "out" }, ({ q }) => fill(config.probeOut, { q: ft(q) }))
    .with({ kind: "top" }, ({ q }) => fill(config.probeTop, { q: ft(q) }))
    .with({ kind: "in" }, ({ q, up }) => fill(config.probeIn, { q: ft(q), bigger: ft(up) }))
    .exhaustive();

  const ruleButtons = map(config.rules, ({ id, label }) => {
    const chooseRule = () => chk.pickRule(id);
    const ruleButtonClassName = lab.toggle({ active: id === rule?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={ruleButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleSet = rule ? <FormulaBox className={cut.texBox()} tex={rule.setTex} /> : null;
  const ruleNote = rule ? <RichLine className={cut.note()} text={rule.note} /> : null;
  const changeProbe = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => chk.typeProbe(target.value);
  const probeTone = match(probeState?.kind)
    .with("in", () => "water" as const)
    .with("bad", () => "plain" as const)
    .otherwise(() => "warn" as const);
  const probeClassName = cut.step({ tone: probeTone });
  const squareNote = square ? (
    <>
      {" "}
      <RichMathText text={fill(config.squareLine, { q: ft(probeState?.q), qq: ft(square.qq), n: square.n, rel: square.rel })} />
    </>
  ) : null;
  const probeNote = probeLine ? (
    <p className={probeClassName}>
      <RichMathText text={probeLine} />
      {squareNote}
    </p>
  ) : null;
  const verdictText = fill(result.isCut ? config.verdictCut : config.verdictNot, { set: config.setName });
  const setLineRows = [{ name: config.setName, set: chk.set, tone: "water" }] as const;
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={LAB_STACKS.regular} label={config.presetsLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <div className={cut.row()}>{ruleButtons}</div>
      </LabelledRow>
      {ruleSet}
      {ruleNote}

      <div className={cut.board()}>
        <CutLineSvg rows={setLineRows} marks={marks} />
      </div>
      <CutLegendRow legend={config.legend} />

      <p className={lab.label()}>{config.focusHint}</p>
      <CutCheckList config={config} result={result} focus={chk.focus} onFocus={chk.setFocus} />

      <div className={cut.entryRow()}>
        <label {...CUT_CHECK_CARD.probeLabel}>
          <span className={lab.label()}>{config.probeLabel}</span>
          <input {...CUT_CHECK_CARD.probeField} value={chk.probeText} placeholder={config.probePlaceholder} onChange={changeProbe} />
        </label>
      </div>
      {probeNote}

      <RichLine className={cut.verdict({ ok: result.isCut })} text={verdictText} />
    </LabCard>
  );
}
