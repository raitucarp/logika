"use client";

import React, { useState } from "react";
import { every, includes, join, map, range } from "lodash-es";
import type { FunctionBasicsProbeConfiguration } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionBasicsProbeTable } from "./FunctionBasicsProbeTable";
import { FunctionBasicsCasesPanel } from "./FunctionBasicsCasesPanel";
import {
  agreeingInputs,
  evaluateFormula,
  formulaWorkTex,
  probeInputs,
  reachedValues,
} from "./function-basics-formula-math";
import { fillSlots } from "./function-basics-function-math";
import { LabCard } from "./LabCard";
import { LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";
import { functionBasics } from "./FunctionBasicsLabs.styles";
import type { FunctionBasicsFormula } from "@/data/schema/function-basics-probe";

const FUNCTION_BASICS_PROBE_CARD = {
  inputSlider: { type: RANGE_TYPE, min: 0, className: functionBasics.slider() },
  extensionality: { display: true },
} as const;

interface RangeStripProps {
  readonly configuration: FunctionBasicsProbeConfiguration;
  readonly xValues: number[];
}

/** The values of the formulas over a range of inputs. */
function RangeStrip({ configuration, xValues }: RangeStripProps) {
  const [first] = configuration.formulas;
  const reached = first ? reachedValues(first, xValues) : [];
  const shown = range(0, configuration.maxInput + 2);
  const renderNumberChip = (number: number) => {
    const unreachedTone = number === 0 ? "miss" : "idle";
    const chipClassName = functionBasics.numberChip({ tone: includes(reached, number) ? "hit" : unreachedTone });
    return (
      <span key={number} className={chipClassName}>
        {number}
      </span>
    );
  };
  const numberChips = map(shown, renderNumberChip);
  const rangeNoteText = fillSlots(configuration.rangeNote, { f: first?.letter ?? "f" });
  return (
    <LabelledRow className={functionBasics.stack()} label={configuration.rangeLabel}>
      <div className={functionBasics.strip()}>
        {numberChips}
        <span className={functionBasics.numberChip()}>…</span>
      </div>
      <RichLine className={functionBasics.smallNote()} text={rangeNoteText} />
    </LabelledRow>
  );
}

interface FunctionBasicsProbeCardProps {
  readonly configuration: FunctionBasicsProbeConfiguration;
}

/** Lab 2: two formulas side by side on one slider; they always agree, so they are one function. Then a definition by cases. */
export function FunctionBasicsProbeCard({ configuration }: FunctionBasicsProbeCardProps) {
  const [x, setX] = useState(Math.min(3, configuration.maxInput));
  const xValues = probeInputs(configuration.maxInput);
  const createValue = (formula: FunctionBasicsFormula) => evaluateFormula(formula, x);

  const values = map(configuration.formulas, createValue);
  const agreesWithFirst = (value: number) => value === values[0];
  const isAgreedHere = every(values, agreesWithFirst);
  const agreeCount = agreeingInputs(configuration.formulas, xValues).length;
  const writeFormulaCall = ({ letter }: FunctionBasicsFormula) => `${letter}(${x})`;

  const equalTex = join(map(configuration.formulas, writeFormulaCall), isAgreedHere ? " = " : " \\neq ");

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const renderWorkCard = (formula: FunctionBasicsFormula) => (
    <div key={formula.id} className={functionBasics.workCard()}>
      <FormulaBox tex={formula.ruleTex} />
      <FormulaBox tex={formulaWorkTex(formula, x)} />
    </div>
  );
  const workCards = map(configuration.formulas, renderWorkCard);
  const agreeTag = isAgreedHere ? configuration.agreeTag : configuration.disagreeTag;

  const inputTex = `x = ${x}`;

  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={functionBasics.sliderRow()} label={configuration.inputLabel}>
        <input
          {...FUNCTION_BASICS_PROBE_CARD.inputSlider}
          max={configuration.maxInput}
          value={x}
          onChange={changeX}
          aria-label={configuration.inputLabel}
        />
        <span className={functionBasics.inputValue()}>
          <MathTex tex={inputTex} />
        </span>
      </LabelledRow>

      <div className={functionBasics.workGrid()}>{workCards}</div>
      <div className={prop.row()}>
        <span className={functionBasics.agree({ ok: isAgreedHere })}>{agreeTag}</span>
        <MathTex tex={equalTex} />
      </div>

      <LabelledRow className={functionBasics.stack()} label={configuration.tableLabel}>
        <FunctionBasicsProbeTable formulas={configuration.formulas} xValues={xValues} focus={x} onFocus={setX} />
        <RichLine
          className={functionBasics.smallNote()}
          text={fillSlots(configuration.agreeNote, { count: agreeCount })}
        />
      </LabelledRow>

      <div className={prop.note()}>
        <MathTex tex={configuration.extensionalityTex} {...FUNCTION_BASICS_PROBE_CARD.extensionality} />
        <RichMathText text={configuration.extensionalityNote} />
      </div>

      <RangeStrip configuration={configuration} xValues={xValues} />

      <div className={functionBasics.divider()}>
        <FunctionBasicsCasesPanel configuration={configuration.cases} xValues={xValues} />
      </div>
    </LabCard>
  );
}
