"use client";

import React, { useState } from "react";
import { every, includes, join, map, range } from "lodash-es";
import type { FnbProbeConfig } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnbProbeTable } from "./FnbProbeTable";
import { FnbCasesPanel } from "./FnbCasesPanel";
import { agreeingInputs, evalFormula, formulaWorkTex, probeInputs, reachedValues } from "./fnb-formula-math";
import { fillSlots } from "./fnb-function-math";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

/** Lab 2: two formulas side by side on one slider; they always agree, so they are one function. Then a definition by cases. */
export function FnbProbeCard({ config }: { readonly config: FnbProbeConfig }) {
  const [x, setX] = useState(Math.min(3, config.maxInput));
  const xs = probeInputs(config.maxInput);
  const [first] = config.formulas;
  const values = map(config.formulas, (f) => evalFormula(f, x));
  const isAgreedHere = every(values, (v) => v === values[0]);
  const agreeCount = agreeingInputs(config.formulas, xs).length;
  const reached = first ? reachedValues(first, xs) : [];
  const shown = range(0, config.maxInput + 2);
  const equalTex = join(map(config.formulas, ({ letter }) => `${letter}(${x})`), isAgreedHere ? " = " : " \\neq ");

  const changeX = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => setX(Number(target.value));
  const workCards = map(config.formulas, (f) => (
    <div key={f.id} className={fnb.workCard()}>
      <div><MathTex tex={f.ruleTex} /></div>
      <div><MathTex tex={formulaWorkTex(f, x)} /></div>
    </div>
  ));
  const agreeTag = isAgreedHere ? config.agreeTag : config.disagreeTag;
  const numberChips = map(shown, (n) => {
    const unreachedTone = n === 0 ? "miss" : "idle";
    const chipClassName = fnb.numChip({ tone: includes(reached, n) ? "hit" : unreachedTone });
    return (
      <span key={n} className={chipClassName}>{n}</span>
    );
  });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={fnb.sliderRow()}>
        <span className={lab.label()}>{config.inputLabel}</span>
        <input type="range" min={0} max={config.maxInput} value={x} onChange={changeX} className={fnb.slider()} aria-label={config.inputLabel} />
        <span className={fnb.inputValue()}><MathTex tex={`x = ${x}`} /></span>
      </div>

      <div className={fnb.workGrid()}>
        {workCards}
      </div>
      <div className={prop.row()}>
        <span className={fnb.agree({ ok: isAgreedHere })}>{agreeTag}</span>
        <MathTex tex={equalTex} />
      </div>

      <div className={fnb.stack()}>
        <span className={lab.label()}>{config.tableLabel}</span>
        <FnbProbeTable formulas={config.formulas} xs={xs} focus={x} onFocus={setX} />
        <p className={fnb.smallNote()}><RichMathText text={fillSlots(config.agreeNote, { count: agreeCount })} /></p>
      </div>

      <div className={prop.note()}>
        <MathTex tex={config.extensionalityTex} display />
        <RichMathText text={config.extensionalityNote} />
      </div>

      <div className={fnb.stack()}>
        <span className={lab.label()}>{config.rangeLabel}</span>
        <div className={fnb.strip()}>
          {numberChips}
          <span className={fnb.numChip()}>…</span>
        </div>
        <p className={fnb.smallNote()}><RichMathText text={fillSlots(config.rangeNote, { f: first?.letter ?? "f" })} /></p>
      </div>

      <div className={fnb.divider()}>
        <FnbCasesPanel config={config.cases} xs={xs} />
      </div>
    </section>
  );
}
