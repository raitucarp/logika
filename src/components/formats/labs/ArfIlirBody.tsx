"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { classSetTex, classWorkTex, tauMirrorTex } from "./arf-twin-tex";
import type { ArfTwinState } from "./use-arf-twin";
import { signedWord } from "./ArfBonBody";
import { LAB_STACKS } from "./lab-looks";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfIlirBodyProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

const ARF_ILIR_BODY_CENTER_TEX_BOX = { className: arf.texBox({ align: "center" }) } as const;

/**
 * Ulu against Ilir: the same working on paper, word for word, but every pair Ilir writes is mirrored. τ swaps the
 * entries of each pair and carries Ulu's answer onto Ilir's. Below, the same x as the set each builder made: the
 * set Ilir calls x is the very set Ulu calls −x (and for 0, one and the same set).
 */
export function ArfIlirBody({ config, tex, st }: ArfIlirBodyProps) {
  const r = st.mirror;
  const sides = [
    { who: "ulu" as const, title: config.uluTitle, note: config.uluNote, template: tex.intClass, out: r.ulu },
    { who: "ilir" as const, title: st.rivalWords.title, note: st.rivalWords.note, template: tex.mirrorClass, out: r.ilir },
  ];
  const setsLine = st.x === 0 ? config.ilirSameLine : fill(config.ilirSetsLine, { x: signedWord(st.x), alias: signedWord(-st.x) });

  const sideBoxes = map(sides, ({ out, who, title, note, template }) => {
    const orderWord = out ? config.trueWord : config.falseWord;
    const orderLine = typeof out === "boolean" ? <p className={arf.kind()}>{orderWord}</p> : null;
    return (
      <div key={who} className={arf.side({ who })}>
        <span className={arf.sideTitle({ who })}>{title}</span>
        <RichLine className={arf.stepHead()} text={note} />
        <FormulaBox className={arf.texBox()} tex={st.opWords.uluRuleTex} />
        <FormulaBox className={arf.texBox()} tex={classWorkTex(template, st.op, st.xRep, st.yRep, out)} />
        {orderLine}
      </div>
    );
  });
  const mirrorBox =
    r.op !== "leq" ? <FormulaBox className={ARF_ILIR_BODY_CENTER_TEX_BOX.className} tex={tauMirrorTex(tex, r.ulu)} /> : null;
  const uluSetTex = classSetTex(tex, tex.intClass, "kuratowski", st.x);
  const ilirSetTex = classSetTex(tex, tex.mirrorClass, "swapped", st.x);
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arf.layout()}>{sideBoxes}</div>
      <LabelledRow className={arf.panel()} label={config.tauTitle} labelClassName={arf.stepHead()}>
        <FormulaBox className={ARF_ILIR_BODY_CENTER_TEX_BOX.className} tex={st.rivalWords.tauTex} />
        {mirrorBox}
        <RichLine className={arf.verdict({ ok: r.isAgreed })} text={fill(config.tauOkLine, { op: st.opWords.label })} />
      </LabelledRow>
      <LabelledRow className={arf.panel()} label={config.setsTitle} labelClassName={arf.stepHead()}>
        <FormulaBox className={arf.texBox()} tex={uluSetTex} />
        <FormulaBox className={arf.texBox()} tex={ilirSetTex} />
        <RichLine className={arf.note()} text={setsLine} />
      </LabelledRow>
    </div>
  );
}
