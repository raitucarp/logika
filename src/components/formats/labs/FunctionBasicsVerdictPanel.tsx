"use client";

import React from "react";
import { isEmpty, map } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionBasicsMapping, FunctionBasicsVerdictCopy } from "@/data/schema/function-basics-lab";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import {
  fillSlots,
  idsTex,
  nameOf,
  namesOf,
  type ArgumentReport,
  type MapReport,
} from "./function-basics-function-math";
import { LAB_LOOKS } from "./lab-looks";
import { functionBasics } from "./FunctionBasicsLabs.styles";

interface FunctionBasicsVerdictPanelProps {
  readonly copy: FunctionBasicsVerdictCopy;
  readonly mapping: Pick<FunctionBasicsMapping, "letter" | "domainTex" | "codomainTex" | "domain" | "codomain">;
  readonly report: MapReport;
  readonly label?: string;
}

type Mapping = Pick<FunctionBasicsMapping, "domain" | "codomain">;

/** One line per argument: its single value, or the trouble (no value, or several). */
export function argumentLine(copy: FunctionBasicsVerdictCopy, mapping: Mapping, argument: ArgumentReport) {
  const x = nameOf(mapping.domain, argument.id);
  const whenNone = () => fillSlots(copy.noValue, { x });
  const whenOne = () => fillSlots(copy.oneValue, { x, y: nameOf(mapping.codomain, argument.values[0]) });
  const whenMany = () =>
    fillSlots(copy.manyValues, { x, n: argument.values.length, values: namesOf(mapping.codomain, argument.values) });
  return match(argument.status).with("none", whenNone).with("one", whenOne).with("many", whenMany).exhaustive();
}

/** Live verdict: is the relation a function? Which arguments break the rule, and what is the daerah hasil? */
export function FunctionBasicsVerdictPanel({ copy, mapping, report, label }: FunctionBasicsVerdictPanelProps) {
  const isOk = report.isFunction;
  const rangeNote = isEmpty(report.unused)
    ? copy.allUsedNote
    : fillSlots(copy.unusedNote, { list: namesOf(mapping.codomain, report.unused) });
  const verdictTitle = isOk ? copy.functionTitle : copy.notFunctionTitle;
  const labelTag = label ? <span className={LAB_LOOKS.smallCapsLabel}>{label}</span> : null;
  const renderArgumentItem = (argument: ArgumentReport) => (
    <li key={argument.id} className={functionBasics.argumentItem({ status: argument.status })}>
      <span className={functionBasics.argumentDot({ status: argument.status })} />
      <RichMathText text={argumentLine(copy, mapping, argument)} />
    </li>
  );
  const argumentItems = map(report.argumentReports, renderArgumentItem);
  const signatureTex = `${mapping.letter} \\colon ${mapping.domainTex} \\to ${mapping.codomainTex}`;
  const rangeTex = `\\operatorname{ran}(${mapping.letter}) = ${idsTex(report.range)}`;
  const functionLines = isOk ? (
    <>
      <FormulaBox tex={signatureTex} />
      <FormulaBox tex={rangeTex} />
      <RichLine className={functionBasics.smallNote()} text={rangeNote} />
    </>
  ) : (
    <RichLine className={functionBasics.smallNote()} text={copy.rangePending} />
  );
  return (
    <div className={functionBasics.stack()}>
      <div className={functionBasics.verdict({ ok: isOk })}>
        <RichLine className={functionBasics.verdictTitle({ ok: isOk })} text={verdictTitle} />
        {labelTag}
        <ul className={functionBasics.argumentList()}>{argumentItems}</ul>
      </div>
      <LabelledRow
        className={functionBasics.workCard()}
        label={copy.rangeLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        {functionLines}
      </LabelledRow>
    </div>
  );
}
