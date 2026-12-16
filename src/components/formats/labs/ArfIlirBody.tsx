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
  config: ArfTwinConfig;
  tex: ArfTex;
  st: ArfTwinState;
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

  return (
    <div className="space-y-4">
      <div className={arf.layout()}>
        {map(sides, (side) => (
          <div key={side.who} className={arf.side({ who: side.who })}>
            <span className={arf.sideTitle({ who: side.who })}>{side.title}</span>
            <p className={arf.stepHead()}><RichMathText text={side.note} /></p>
            <div className={arf.texBox()}><MathTex tex={st.opWords.uluRuleTex} /></div>
            <div className={arf.texBox()}><MathTex tex={classWorkTex(side.template, st.op, st.xRep, st.yRep, side.out)} /></div>
            {typeof side.out === "boolean" && <p className={arf.kind()}>{side.out ? config.trueWord : config.falseWord}</p>}
          </div>
        ))}
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.tauTitle}</span>
        <div className={arf.texBox({ align: "center" })}><MathTex tex={st.rivalWords.tauTex} /></div>
        {r.op !== "leq" && <div className={arf.texBox({ align: "center" })}><MathTex tex={tauMirrorTex(tex, r.ulu)} /></div>}
        <p className={arf.verdict({ ok: r.agree })}><RichMathText text={fill(config.tauOkLine, { op: st.opWords.label })} /></p>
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
