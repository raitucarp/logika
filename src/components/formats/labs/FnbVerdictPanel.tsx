"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbMapping, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fillSlots, idsTex, nameOf, namesOf, type ArgReport, type MapReport } from "./fnb-function-math";
import { lab } from "./lab.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbVerdictPanelProps {
  copy: FnbVerdictCopy;
  mapping: Pick<FnbMapping, "letter" | "domainTex" | "codomainTex" | "domain" | "codomain">;
  report: MapReport;
  label?: string;
}

/** One line per argument: its single value, or the trouble (no value, or several). */
export function argLine(copy: FnbVerdictCopy, mapping: Pick<FnbMapping, "domain" | "codomain">, arg: ArgReport) {
  const x = nameOf(mapping.domain, arg.id);
  return match(arg.status)
    .with("none", () => fillSlots(copy.noValue, { x }))
    .with("one", () => fillSlots(copy.oneValue, { x, y: nameOf(mapping.codomain, arg.values[0]) }))
    .with("many", () => fillSlots(copy.manyValues, { x, n: arg.values.length, values: namesOf(mapping.codomain, arg.values) }))
    .exhaustive();
}

/** Live verdict: is the relation a function? Which arguments break the rule, and what is the daerah hasil? */
export function FnbVerdictPanel({ copy, mapping, report, label }: FnbVerdictPanelProps) {
  const ok = report.isFunction;
  const rangeNote = isEmpty(report.unused) ? copy.allUsedNote : fillSlots(copy.unusedNote, { list: namesOf(mapping.codomain, report.unused) });
  return (
    <div className={fnb.stack()}>
      <div className={fnb.verdict({ ok })}>
        <p className={fnb.verdictTitle({ ok })}><RichMathText text={ok ? copy.functionTitle : copy.notFunctionTitle} /></p>
        {label && <span className={lab.label({ size: "xs", caps: true })}>{label}</span>}
        <ul className={fnb.argList()}>
          {map(report.args, (arg) => (
            <li key={arg.id} className={fnb.argItem({ status: arg.status })}>
              <span className={fnb.argDot({ status: arg.status })} />
              <RichMathText text={argLine(copy, mapping, arg)} />
            </li>
          ))}
        </ul>
      </div>
      <div className={fnb.workCard()}>
        <span className={lab.label({ size: "xs", caps: true })}>{copy.rangeLabel}</span>
        {ok ? (
          <>
            <div><MathTex tex={`${mapping.letter} \\colon ${mapping.domainTex} \\to ${mapping.codomainTex}`} /></div>
            <div><MathTex tex={`\\operatorname{ran}(${mapping.letter}) = ${idsTex(report.range)}`} /></div>
            <p className={fnb.smallNote()}><RichMathText text={rangeNote} /></p>
          </>
        ) : (
          <p className={fnb.smallNote()}><RichMathText text={copy.rangePending} /></p>
        )}
      </div>
    </div>
  );
}
