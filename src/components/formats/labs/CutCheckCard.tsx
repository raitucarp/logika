"use client";

import React from "react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfig } from "@/data/schema/cuts-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { CutLineSvg } from "./CutLineSvg";
import { CutCheckList } from "./CutCheckList";
import { CutLegendRow } from "./CutLegendRow";
import { useCutCheck } from "./use-cut-check";
import { checkMarks, ft } from "./cut-check-lines";
import { squareCheck } from "./cut-gauge-math";
import { approxReal, fromValue } from "./cut-real";
import { fill } from "./inv-math";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";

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
    return (
      <button key={id} type="button" onClick={chooseRule} className={lab.toggle({ active: id === rule?.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleSet = rule ? <div className={cut.texBox()}><MathTex tex={rule.setTex} /></div> : null;
  const ruleNote = rule ? <p className={cut.note()}><RichMathText text={rule.note} /></p> : null;
  const changeProbe = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => chk.typeProbe(target.value);
  const probeTone = match(probeState?.kind)
    .with("in", () => "water" as const)
    .with("bad", () => "plain" as const)
    .otherwise(() => "warn" as const);
  const probeClassName = cut.step({ tone: probeTone });
  const squareNote = square ? <> <RichMathText text={fill(config.squareLine, { q: ft(probeState?.q), qq: ft(square.qq), n: square.n, rel: square.rel })} /></> : null;
  const probeNote = probeLine ? (
    <p className={probeClassName}>
      <RichMathText text={probeLine} />
      {squareNote}
    </p>
  ) : null;
  const verdictText = fill(result.isCut ? config.verdictCut : config.verdictNot, { set: config.setName });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.presetsLabel}</span>
        <div className={cut.row()}>
          {ruleButtons}
        </div>
      </div>
      {ruleSet}
      {ruleNote}

      <div className={cut.board()}>
        <CutLineSvg rows={[{ name: config.setName, set: chk.set, tone: "water" }]} marks={marks} />
      </div>
      <CutLegendRow legend={config.legend} />

      <p className={lab.label()}>{config.focusHint}</p>
      <CutCheckList config={config} result={result} focus={chk.focus} onFocus={chk.setFocus} />

      <div className={cut.entryRow()}>
        <label className="inline-flex items-center gap-2">
          <span className={lab.label()}>{config.probeLabel}</span>
          <input type="text" inputMode="text" value={chk.probeText} placeholder={config.probePlaceholder} onChange={changeProbe} className={cut.entry()} />
        </label>
      </div>
      {probeNote}

      <p className={cut.verdict({ ok: result.isCut })}>
        <RichMathText text={verdictText} />
      </p>
    </section>
  );
}
