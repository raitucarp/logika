"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArithmetizationTex, ArithmetizationTwinConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { bonSetsTex, bonWorkTex, classWorkTex, tauBonTex } from "./arithmetization-twin-tex";
import type { ArithmetizationTwinState } from "./use-arithmetization-twin";
import { LAB_STACKS } from "./lab-looks";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";
import type { IntegerSlip } from "@/data/schema/integers-lab";
import type { ArithmetizationSigned } from "./arithmetization-twin-math";

interface RenderSideBoxInput {
  lessOrEqual: boolean | IntegerSlip | ArithmetizationSigned;
  who: "ulu" | "ilir";
  title: string;
  note: string;
  rule: string;
  work: string;
}

interface ArithmetizationBonBodyProps {
  readonly configuration: ArithmetizationTwinConfiguration;
  readonly tex: ArithmetizationTex;
  readonly state: ArithmetizationTwinState;
}

/** A value with a true minus sign, for the lines under the formulas. */
export const signedWord = (integer: number) => (integer < 0 ? `−${-integer}` : String(integer));

const ARITHMETIZATION_BON_BODY_CENTER_TEX_BOX = { className: arithmetization.texBox({ align: "center" }) } as const;

/**
 * Ulu against Mang Dullah's bon book: classes [a, b] by Ulu's rules, signed naturals ⟨s, n⟩ by the book's rules by
 * cases; τ carries Ulu's answer onto the book's. Below, the same x as two sets: an infinite class against a pair.
 */
export function ArithmetizationBonBody({ configuration, tex, state }: ArithmetizationBonBodyProps) {
  const result = state.bon;
  const sides = [
    {
      who: "ulu" as const,
      title: configuration.uluTitle,
      note: configuration.uluNote,
      rule: state.operationWords.uluRuleTex,
      work: classWorkTex(tex.integerClass, state.operation, state.xRepresentative, state.yRepresentative, result.ulu),
      lessOrEqual: result.ulu,
    },
    {
      who: "ilir" as const,
      title: state.rivalWords.title,
      note: state.rivalWords.note,
      rule: state.operationWords.bonRuleTex,
      work: bonWorkTex(state.xSign, state.ySign, result),
      lessOrEqual: result.bon,
    },
  ];
  const tauLine = tauBonTex(tex, result);
  const sets = bonSetsTex(tex, state.x, state.xSign);
  const renderSideBox = ({ lessOrEqual, who, title, note, rule, work }: RenderSideBoxInput) => {
    const orderWord = lessOrEqual ? configuration.trueWord : configuration.falseWord;
    const orderLine = typeof lessOrEqual === "boolean" ? <p className={arithmetization.kind()}>{orderWord}</p> : null;
    return (
      <div key={who} className={arithmetization.side({ who })}>
        <span className={arithmetization.sideTitle({ who })}>{title}</span>
        <RichLine className={arithmetization.stepHead()} text={note} />
        <FormulaBox className={arithmetization.texBox()} tex={rule} />
        <FormulaBox className={arithmetization.texBox()} tex={work} />
        {orderLine}
      </div>
    );
  };

  const sideBoxes = map(sides, renderSideBox);
  const tauBox = tauLine ? (
    <FormulaBox className={ARITHMETIZATION_BON_BODY_CENTER_TEX_BOX.className} tex={tauLine} />
  ) : null;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arithmetization.layout()}>{sideBoxes}</div>
      <LabelledRow
        className={arithmetization.panel()}
        label={configuration.tauTitle}
        labelClassName={arithmetization.stepHead()}
      >
        <FormulaBox className={ARITHMETIZATION_BON_BODY_CENTER_TEX_BOX.className} tex={state.rivalWords.tauTex} />
        {tauBox}
        <RichLine
          className={arithmetization.verdict({ ok: result.isAgreed })}
          text={fill(configuration.tauOkLine, { op: state.operationWords.label })}
        />
      </LabelledRow>
      <LabelledRow
        className={arithmetization.panel()}
        label={configuration.setsTitle}
        labelClassName={arithmetization.stepHead()}
      >
        <FormulaBox className={arithmetization.texBox()} tex={sets.ulu} />
        <FormulaBox className={arithmetization.texBox()} tex={sets.bon} />
        <RichLine
          className={arithmetization.note()}
          text={fill(configuration.bonSetsLine, { x: signedWord(state.x) })}
        />
      </LabelledRow>
    </div>
  );
}
