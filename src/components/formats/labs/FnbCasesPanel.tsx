"use client";

import React, { useState } from "react";
import { find, includes, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbCasesConfig } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { caseOutcome, troubleInputs } from "./fnb-formula-math";
import { fillSlots } from "./fnb-function-math";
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
    return (
      <button key={id} type="button" onClick={chooseDefinition} className={lab.toggle({ active: id === def.id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const numberButtons = map(xs, (n) => {
    const chooseNumber = () => setX(n);
    return (
      <button key={n} type="button" onClick={chooseNumber} className={lab.toggle({ active: n === x, shape: "circle" })}>{n}</button>
    );
  });
  const caseRows = map(def.cases, ({ valueTex, whenLabel }, i) => (
    <li key={i} className={fnb.caseRow({ hit: includes(outcome.hits, i) })}>
      <MathTex tex={`${def.letter}(x) = ${valueTex}`} />
      <RichMathText text={whenLabel} />
    </li>
  ));
  const valueLine = !isEmpty(outcome.values) ? <div><MathTex tex={join(map(outcome.values, (v) => `${def.letter}(${x}) = ${valueTex(v)}`), ", \\quad ")} /></div> : null;
  const sweepClassName = isEmpty(trouble) ? prop.success() : prop.warn();
  const sweepText = isEmpty(trouble) ? config.sweepGood : fillSlots(config.sweepBad, { list: join(map(trouble, "x"), ", ") });
  return (
    <div className={fnb.section()}>
      <div>
        <h3 className={fnb.subTitle()}><RichMathText text={config.title} /></h3>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>
      <div className={prop.row()}>
        <span className={lab.label()}>{config.definitionsLabel}</span>
        {definitionButtons}
      </div>
      <p className={prop.note()}><RichMathText text={def.note} /></p>

      <div className={fnb.strip()}>
        {numberButtons}
      </div>

      <ul className={fnb.caseList()}>
        {caseRows}
      </ul>

      <div className={fnb.verdict({ ok: outcome.status === "one" })}>
        <p className={fnb.verdictTitle({ ok: outcome.status === "one" })}><RichMathText text={status} /></p>
        {valueLine}
      </div>

      <div className={fnb.stack()}>
        <span className={lab.label()}>{fillSlots(config.sweepLabel, { max: xs.length - 1 })}</span>
        <p className={sweepClassName}>
          <RichMathText text={sweepText} />
        </p>
      </div>
    </div>
  );
}
