"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { bonSetsTex, bonWorkTex, classWorkTex, tauBonTex } from "./arf-twin-tex";
import type { ArfTwinState } from "./use-arf-twin";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfBonBodyProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

/** A value with a true minus sign, for the lines under the formulas. */
export const signedWord = (v: number) => (v < 0 ? `−${-v}` : String(v));

/**
 * Ulu against Mang Dullah's bon book: classes [a, b] by Ulu's rules, signed naturals ⟨s, n⟩ by the book's rules by
 * cases; τ carries Ulu's answer onto the book's. Below, the same x as two sets: an infinite class against a pair.
 */
export function ArfBonBody({ config, tex, st }: ArfBonBodyProps) {
  const r = st.bon;
  const sides = [
    { who: "ulu" as const, title: config.uluTitle, note: config.uluNote, rule: st.opWords.uluRuleTex, work: classWorkTex(tex.intClass, st.op, st.xRep, st.yRep, r.ulu), leq: r.ulu },
    { who: "ilir" as const, title: st.rivalWords.title, note: st.rivalWords.note, rule: st.opWords.bonRuleTex, work: bonWorkTex(st.tx, st.ty, r), leq: r.bon },
  ];
  const tauLine = tauBonTex(tex, r);
  const sets = bonSetsTex(tex, st.x, st.tx);

  const sideBoxes = map(sides, ({ leq, who, title, note, rule, work }) => {
    const orderWord = leq ? config.trueWord : config.falseWord;
    const orderLine = typeof leq === "boolean" ? <p className={arf.kind()}>{orderWord}</p> : null;
    return (
      <div key={who} className={arf.side({ who })}>
        <span className={arf.sideTitle({ who })}>{title}</span>
        <p className={arf.stepHead()}><RichMathText text={note} /></p>
        <div className={arf.texBox()}><MathTex tex={rule} /></div>
        <div className={arf.texBox()}><MathTex tex={work} /></div>
        {orderLine}
      </div>
    );
  });
  const tauBox = tauLine ? <div className={arf.texBox({ align: "center" })}><MathTex tex={tauLine} /></div> : null;
  return (
    <div className="space-y-4">
      <div className={arf.layout()}>
        {sideBoxes}
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.tauTitle}</span>
        <div className={arf.texBox({ align: "center" })}><MathTex tex={st.rivalWords.tauTex} /></div>
        {tauBox}
        <p className={arf.verdict({ ok: r.isAgreed })}><RichMathText text={fill(config.tauOkLine, { op: st.opWords.label })} /></p>
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.setsTitle}</span>
        <div className={arf.texBox()}><MathTex tex={sets.ulu} /></div>
        <div className={arf.texBox()}><MathTex tex={sets.bon} /></div>
        <p className={arf.note()}><RichMathText text={fill(config.bonSetsLine, { x: signedWord(st.x) })} /></p>
      </div>
    </div>
  );
}
