"use client";

import React, { useState } from "react";
import { find, includes, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbCasesConfig } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { caseOutcome, troubleInputs } from "./fnb-formula-math";
import { fillSlots } from "./fnb-function-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

const valueTex = (v: number) => (Number.isInteger(v) ? String(v) : `\\tfrac{${v * 2}}{2}`);

/** Definition by cases: pick an input and see which cases it falls into; a sweep lists inputs with no case or two. */
export function FnbCasesPanel({ config, xs }: { readonly config: FnbCasesConfig; readonly xs: number[] }) {
  const [defId, setDefId] = useState(config.definitions[0]?.id ?? "");
  const [x, setX] = useState(1);
  const def = find(config.definitions, { id: defId }) ?? config.definitions[0];
  if (!def) return null;
  const outcome = caseOutcome(def.cases, x);
  const trouble = troubleInputs(def.cases, xs);
  const status = match(outcome.status)
    .with("none", () => fillSlots(config.noCase, { x }))
    .with("one", () => fillSlots(config.oneCase, { x }))
    .with("many", () => fillSlots(config.manyCases, { x, n: outcome.hits.length }))
    .exhaustive();

  const definitionButtons = map(config.definitions, ({ id, label }) => {
    const chooseDefinition = () => setDefId(id);
    const definitionButtonClassName = lab.toggle({ active: id === def.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseDefinition} className={definitionButtonClassName}>
        {label}
      </button>
    );
  });
  const numberButtons = map(xs, (n) => {
    const chooseNumber = () => setX(n);
    const numberButtonClassName = lab.toggle({ active: n === x, shape: "circle" });
    return (
      <button key={n} type={BUTTON_TYPE} onClick={chooseNumber} className={numberButtonClassName}>
        {n}
      </button>
    );
  });
  const caseRows = map(def.cases, ({ valueTex, whenLabel }, i) => {
    const imageTex = `${def.letter}(x) = ${valueTex}`;
    return (
      <li key={i} className={fnb.caseRow({ hit: includes(outcome.hits, i) })}>
        <MathTex tex={imageTex} />
        <RichMathText text={whenLabel} />
      </li>
    );
  });
  const valuesTex = join(
    map(outcome.values, (v) => `${def.letter}(${x}) = ${valueTex(v)}`),
    ", \\quad ",
  );
  const valueLine = !isEmpty(outcome.values) ? <FormulaBox tex={valuesTex} /> : null;
  const sweepLabel = fillSlots(config.sweepLabel, { max: xs.length - 1 });
  const sweepClassName = isEmpty(trouble) ? prop.success() : prop.warn();
  const sweepText = isEmpty(trouble) ? config.sweepGood : fillSlots(config.sweepBad, { list: join(map(trouble, "x"), ", ") });
  const outcomeBoxClassName = fnb.verdict({ ok: outcome.status === "one" });
  const outcomeTitleClassName = fnb.verdictTitle({ ok: outcome.status === "one" });
  return (
    <div className={fnb.section()}>
      <div>
        <h3 className={fnb.subTitle()}>
          <RichMathText text={config.title} />
        </h3>
        <RichLine className={LAB_LOOKS.hint} text={config.hint} />
      </div>
      <LabelledRow className={prop.row()} label={config.definitionsLabel}>
        {definitionButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={def.note} />

      <div className={fnb.strip()}>{numberButtons}</div>

      <ul className={fnb.caseList()}>{caseRows}</ul>

      <div className={outcomeBoxClassName}>
        <RichLine className={outcomeTitleClassName} text={status} />
        {valueLine}
      </div>

      <LabelledRow className={fnb.stack()} label={sweepLabel}>
        <RichLine className={sweepClassName} text={sweepText} />
      </LabelledRow>
    </div>
  );
}
