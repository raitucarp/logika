"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbMapping, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fillSlots, idsTex, nameOf, namesOf, type ArgReport, type MapReport } from "./fnb-function-math";
import { LAB_LOOKS } from "./lab-looks";
import { fnb } from "./FunctionBasicsLabs.styles";

interface FnbVerdictPanelProps {
  readonly copy: FnbVerdictCopy;
  readonly mapping: Pick<FnbMapping, "letter" | "domainTex" | "codomainTex" | "domain" | "codomain">;
  readonly report: MapReport;
  readonly label?: string;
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
  const isOk = report.isFunction;
  const rangeNote = isEmpty(report.unused)
    ? copy.allUsedNote
    : fillSlots(copy.unusedNote, { list: namesOf(mapping.codomain, report.unused) });
  const verdictTitle = isOk ? copy.functionTitle : copy.notFunctionTitle;
  const labelTag = label ? <span className={LAB_LOOKS.smallCapsLabel}>{label}</span> : null;
  const argumentItems = map(report.args, (arg) => (
    <li key={arg.id} className={fnb.argItem({ status: arg.status })}>
      <span className={fnb.argDot({ status: arg.status })} />
      <RichMathText text={argLine(copy, mapping, arg)} />
    </li>
  ));
  const signatureTex = `${mapping.letter} \\colon ${mapping.domainTex} \\to ${mapping.codomainTex}`;
  const rangeTex = `\\operatorname{ran}(${mapping.letter}) = ${idsTex(report.range)}`;
  const functionLines = isOk ? (
    <>
      <FormulaBox tex={signatureTex} />
      <FormulaBox tex={rangeTex} />
      <RichLine className={fnb.smallNote()} text={rangeNote} />
    </>
  ) : (
    <RichLine className={fnb.smallNote()} text={copy.rangePending} />
  );
  return (
    <div className={fnb.stack()}>
      <div className={fnb.verdict({ ok: isOk })}>
        <RichLine className={fnb.verdictTitle({ ok: isOk })} text={verdictTitle} />
        {labelTag}
        <ul className={fnb.argList()}>{argumentItems}</ul>
      </div>
      <LabelledRow className={fnb.workCard()} label={copy.rangeLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {functionLines}
      </LabelledRow>
    </div>
  );
}
