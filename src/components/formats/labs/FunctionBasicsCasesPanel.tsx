"use client";

import React, { useState } from "react";
import { find, includes, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionBasicsCasesConfiguration } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { caseOutcome, troubleInputs } from "./function-basics-formula-math";
import { fillSlots } from "./function-basics-function-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { functionBasics } from "./FunctionBasicsLabs.styles";
import type { FunctionBasicsCase, FunctionBasicsCaseDefinition } from "@/data/schema/function-basics-probe";

const valueTex = (number: number) => (Number.isInteger(number) ? String(number) : `\\tfrac{${number * 2}}{2}`);

interface FunctionBasicsCasesPanelProps {
  readonly configuration: FunctionBasicsCasesConfiguration;
  readonly xValues: number[];
}

/** Definition by cases: pick an input and see which cases it falls into; a sweep lists inputs with no case or two. */
export function FunctionBasicsCasesPanel({ configuration, xValues }: FunctionBasicsCasesPanelProps) {
  const [definitionId, setDefinitionId] = useState(configuration.definitions[0]?.id ?? "");
  const [x, setX] = useState(1);
  const definition = find(configuration.definitions, { id: definitionId }) ?? configuration.definitions[0];
  if (!definition) return null;
  const outcome = caseOutcome(definition.cases, x);
  const trouble = troubleInputs(definition.cases, xValues);
  const whenNone = () => fillSlots(configuration.noCase, { x });
  const whenOne = () => fillSlots(configuration.oneCase, { x });
  const whenMany = () => fillSlots(configuration.manyCases, { x, n: outcome.hits.length });
  const status = match(outcome.status).with("none", whenNone).with("one", whenOne).with("many", whenMany).exhaustive();
  const renderDefinitionButton = ({ id, label }: FunctionBasicsCaseDefinition) => {
    const chooseDefinition = () => setDefinitionId(id);
    const definitionButtonClassName = lab.toggle({ active: id === definition.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseDefinition} className={definitionButtonClassName}>
        {label}
      </button>
    );
  };

  const definitionButtons = map(configuration.definitions, renderDefinitionButton);
  const renderNumberButton = (xValue: number) => {
    const chooseNumber = () => setX(xValue);
    const numberButtonClassName = lab.toggle({ active: xValue === x, shape: "circle" });
    return (
      <button key={xValue} type={BUTTON_TYPE} onClick={chooseNumber} className={numberButtonClassName}>
        {xValue}
      </button>
    );
  };
  const numberButtons = map(xValues, renderNumberButton);
  const renderCaseRow = ({ valueTex, whenLabel }: FunctionBasicsCase, index: number) => {
    const imageTex = `${definition.letter}(x) = ${valueTex}`;
    return (
      <li key={index} className={functionBasics.caseRow({ hit: includes(outcome.hits, index) })}>
        <MathTex tex={imageTex} />
        <RichMathText text={whenLabel} />
      </li>
    );
  };
  const caseRows = map(definition.cases, renderCaseRow);
  const writeValueEquation = (value: number) => `${definition.letter}(${x}) = ${valueTex(value)}`;
  const valuesTex = join(map(outcome.values, writeValueEquation), ", \\quad ");
  const valueLine = !isEmpty(outcome.values) ? <FormulaBox tex={valuesTex} /> : null;
  const sweepLabel = fillSlots(configuration.sweepLabel, { max: xValues.length - 1 });
  const sweepClassName = isEmpty(trouble) ? prop.success() : prop.warn();
  const sweepText = isEmpty(trouble)
    ? configuration.sweepGood
    : fillSlots(configuration.sweepBad, { list: join(map(trouble, "x"), ", ") });
  const outcomeBoxClassName = functionBasics.verdict({ ok: outcome.status === "one" });
  const outcomeTitleClassName = functionBasics.verdictTitle({ ok: outcome.status === "one" });
  return (
    <div className={functionBasics.section()}>
      <div>
        <h3 className={functionBasics.subTitle()}>
          <RichMathText text={configuration.title} />
        </h3>
        <RichLine className={LAB_LOOKS.hint} text={configuration.hint} />
      </div>
      <LabelledRow className={prop.row()} label={configuration.definitionsLabel}>
        {definitionButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={definition.note} />

      <div className={functionBasics.strip()}>{numberButtons}</div>

      <ul className={functionBasics.caseList()}>{caseRows}</ul>

      <div className={outcomeBoxClassName}>
        <RichLine className={outcomeTitleClassName} text={status} />
        {valueLine}
      </div>

      <LabelledRow className={functionBasics.stack()} label={sweepLabel}>
        <RichLine className={sweepClassName} text={sweepText} />
      </LabelledRow>
    </div>
  );
}
