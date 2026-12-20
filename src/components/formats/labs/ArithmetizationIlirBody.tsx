"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArithmetizationTex, ArithmetizationTwinConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { classSetTex, classWorkTex, tauMirrorTex } from "./arithmetization-twin-tex";
import type { ArithmetizationTwinState } from "./use-arithmetization-twin";
import { signedWord } from "./ArithmetizationBonBody";
import { LAB_STACKS } from "./lab-looks";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";
import type { IntegerSlip } from "@/data/schema/integers-lab";

interface RenderSideBoxInput {
  out: boolean | IntegerSlip;
  who: "ulu" | "ilir";
  title: string;
  note: string;
  template: string;
}

interface ArithmetizationIlirBodyProps {
  readonly configuration: ArithmetizationTwinConfiguration;
  readonly tex: ArithmetizationTex;
  readonly state: ArithmetizationTwinState;
}

const ARITHMETIZATION_ILIR_BODY_CENTER_TEX_BOX = { className: arithmetization.texBox({ align: "center" }) } as const;

/**
 * Ulu against Ilir: the same working on paper, word for word, but every pair Ilir writes is mirrored. τ swaps the
 * entries of each pair and carries Ulu's answer onto Ilir's. Below, the same x as the set each builder made: the
 * set Ilir calls x is the very set Ulu calls −x (and for 0, one and the same set).
 */
export function ArithmetizationIlirBody({ configuration, tex, state }: ArithmetizationIlirBodyProps) {
  const result = state.mirror;
  const sides = [
    {
      who: "ulu" as const,
      title: configuration.uluTitle,
      note: configuration.uluNote,
      template: tex.integerClass,
      out: result.ulu,
    },
    {
      who: "ilir" as const,
      title: state.rivalWords.title,
      note: state.rivalWords.note,
      template: tex.mirrorClass,
      out: result.ilir,
    },
  ];
  const setsLine =
    state.x === 0
      ? configuration.ilirSameLine
      : fill(configuration.ilirSetsLine, { x: signedWord(state.x), alias: signedWord(-state.x) });
  const renderSideBox = ({ out, who, title, note, template }: RenderSideBoxInput) => {
    const orderWord = out ? configuration.trueWord : configuration.falseWord;
    const orderLine = typeof out === "boolean" ? <p className={arithmetization.kind()}>{orderWord}</p> : null;
    return (
      <div key={who} className={arithmetization.side({ who })}>
        <span className={arithmetization.sideTitle({ who })}>{title}</span>
        <RichLine className={arithmetization.stepHead()} text={note} />
        <FormulaBox className={arithmetization.texBox()} tex={state.operationWords.uluRuleTex} />
        <FormulaBox
          className={arithmetization.texBox()}
          tex={classWorkTex(template, state.operation, state.xRepresentative, state.yRepresentative, out)}
        />
        {orderLine}
      </div>
    );
  };

  const sideBoxes = map(sides, renderSideBox);
  const mirrorBox =
    result.operation !== "leq" ? (
      <FormulaBox className={ARITHMETIZATION_ILIR_BODY_CENTER_TEX_BOX.className} tex={tauMirrorTex(tex, result.ulu)} />
    ) : null;
  const uluSetTex = classSetTex(tex, tex.integerClass, "kuratowski", state.x);
  const ilirSetTex = classSetTex(tex, tex.mirrorClass, "swapped", state.x);
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arithmetization.layout()}>{sideBoxes}</div>
      <LabelledRow
        className={arithmetization.panel()}
        label={configuration.tauTitle}
        labelClassName={arithmetization.stepHead()}
      >
        <FormulaBox className={ARITHMETIZATION_ILIR_BODY_CENTER_TEX_BOX.className} tex={state.rivalWords.tauTex} />
        {mirrorBox}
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
        <FormulaBox className={arithmetization.texBox()} tex={uluSetTex} />
        <FormulaBox className={arithmetization.texBox()} tex={ilirSetTex} />
        <RichLine className={arithmetization.note()} text={setsLine} />
      </LabelledRow>
    </div>
  );
}
