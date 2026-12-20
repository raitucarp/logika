"use client";

import React, { useState } from "react";
import { every, includes, join, map, range } from "lodash-es";
import type { FnbProbeConfig } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FnbProbeTable } from "./FnbProbeTable";
import { FnbCasesPanel } from "./FnbCasesPanel";
import { agreeingInputs, evalFormula, formulaWorkTex, probeInputs, reachedValues } from "./fnb-formula-math";
import { fillSlots } from "./fnb-function-math";
import { LabCard } from "./LabCard";
import { LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

const FNB_PROBE_CARD = {
  inputSlider: { type: RANGE_TYPE, min: 0, className: fnb.slider() },
  extensionality: { display: true },
} as const;

interface RangeStripProps {
  readonly config: FnbProbeConfig;
  readonly xs: number[];
}

/** The values of the formulas over a range of inputs. */
function RangeStrip({ config, xs }: RangeStripProps) {
  const [first] = config.formulas;
  const reached = first ? reachedValues(first, xs) : [];
  const shown = range(0, config.maxInput + 2);
  const numberChips = map(shown, (n) => {
    const unreachedTone = n === 0 ? "miss" : "idle";
    const chipClassName = fnb.numChip({ tone: includes(reached, n) ? "hit" : unreachedTone });
    return (
      <span key={n} className={chipClassName}>
        {n}
      </span>
    );
  });
  const rangeNoteText = fillSlots(config.rangeNote, { f: first?.letter ?? "f" });
  return (
    <LabelledRow className={fnb.stack()} label={config.rangeLabel}>
      <div className={fnb.strip()}>
        {numberChips}
        <span className={fnb.numChip()}>…</span>
      </div>
      <RichLine className={fnb.smallNote()} text={rangeNoteText} />
    </LabelledRow>
  );
}

/** Lab 2: two formulas side by side on one slider; they always agree, so they are one function. Then a definition by cases. */
export function FnbProbeCard({ config }: { readonly config: FnbProbeConfig }) {
  const [x, setX] = useState(Math.min(3, config.maxInput));
  const xs = probeInputs(config.maxInput);

  const values = map(config.formulas, (f) => evalFormula(f, x));
  const isAgreedHere = every(values, (v) => v === values[0]);
  const agreeCount = agreeingInputs(config.formulas, xs).length;

  const equalTex = join(
    map(config.formulas, ({ letter }) => `${letter}(${x})`),
    isAgreedHere ? " = " : " \\neq ",
  );

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const workCards = map(config.formulas, (f) => (
    <div key={f.id} className={fnb.workCard()}>
      <FormulaBox tex={f.ruleTex} />
      <FormulaBox tex={formulaWorkTex(f, x)} />
    </div>
  ));
  const agreeTag = isAgreedHere ? config.agreeTag : config.disagreeTag;

  const inputTex = `x = ${x}`;

  return (
    <LabCard tone={LAB_TONES.gold} heading={config}>
      <LabelledRow className={fnb.sliderRow()} label={config.inputLabel}>
        <input {...FNB_PROBE_CARD.inputSlider} max={config.maxInput} value={x} onChange={changeX} aria-label={config.inputLabel} />
        <span className={fnb.inputValue()}>
          <MathTex tex={inputTex} />
        </span>
      </LabelledRow>

      <div className={fnb.workGrid()}>{workCards}</div>
      <div className={prop.row()}>
        <span className={fnb.agree({ ok: isAgreedHere })}>{agreeTag}</span>
        <MathTex tex={equalTex} />
      </div>

      <LabelledRow className={fnb.stack()} label={config.tableLabel}>
        <FnbProbeTable formulas={config.formulas} xs={xs} focus={x} onFocus={setX} />
        <RichLine className={fnb.smallNote()} text={fillSlots(config.agreeNote, { count: agreeCount })} />
      </LabelledRow>

      <div className={prop.note()}>
        <MathTex tex={config.extensionalityTex} {...FNB_PROBE_CARD.extensionality} />
        <RichMathText text={config.extensionalityNote} />
      </div>

      <RangeStrip config={config} xs={xs} />

      <div className={fnb.divider()}>
        <FnbCasesPanel config={config.cases} xs={xs} />
      </div>
    </LabCard>
  );
}
