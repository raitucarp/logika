"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { classSetTex, classWorkTex, tauMirrorTex } from "./arf-twin-tex";
import type { ArfTwinState } from "./use-arf-twin";
import { signedWord } from "./ArfBonBody";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfIlirBodyProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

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
        <p className={arf.stepHead()}><RichMathText text={note} /></p>
        <div className={arf.texBox()}><MathTex tex={st.opWords.uluRuleTex} /></div>
        <div className={arf.texBox()}><MathTex tex={classWorkTex(template, st.op, st.xRep, st.yRep, out)} /></div>
        {orderLine}
      </div>
    );
  });
  const mirrorBox = r.op !== "leq" ? <div className={arf.texBox({ align: "center" })}><MathTex tex={tauMirrorTex(tex, r.ulu)} /></div> : null;
  return (
    <div className="space-y-4">
      <div className={arf.layout()}>
        {sideBoxes}
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.tauTitle}</span>
        <div className={arf.texBox({ align: "center" })}><MathTex tex={st.rivalWords.tauTex} /></div>
        {mirrorBox}
        <p className={arf.verdict({ ok: r.isAgreed })}><RichMathText text={fill(config.tauOkLine, { op: st.opWords.label })} /></p>
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.setsTitle}</span>
        <div className={arf.texBox()}><MathTex tex={classSetTex(tex, tex.intClass, "kuratowski", st.x)} /></div>
        <div className={arf.texBox()}><MathTex tex={classSetTex(tex, tex.mirrorClass, "swapped", st.x)} /></div>
        <p className={arf.note()}><RichMathText text={setsLine} /></p>
      </div>
    </div>
  );
}
