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
  config: ArfTwinConfig;
  tex: ArfTex;
  st: ArfTwinState;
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

  return (
    <div className="space-y-4">
      <div className={arf.layout()}>
        {map(sides, (side) => (
          <div key={side.who} className={arf.side({ who: side.who })}>
            <span className={arf.sideTitle({ who: side.who })}>{side.title}</span>
            <p className={arf.stepHead()}><RichMathText text={side.note} /></p>
            <div className={arf.texBox()}><MathTex tex={side.rule} /></div>
            <div className={arf.texBox()}><MathTex tex={side.work} /></div>
            {typeof side.leq === "boolean" && <p className={arf.kind()}>{side.leq ? config.trueWord : config.falseWord}</p>}
          </div>
        ))}
      </div>
      <div className={arf.panel()}>
        <span className={arf.stepHead()}>{config.tauTitle}</span>
        <div className={arf.texBox({ align: "center" })}><MathTex tex={st.rivalWords.tauTex} /></div>
        {tauLine && <div className={arf.texBox({ align: "center" })}><MathTex tex={tauLine} /></div>}
        <p className={arf.verdict({ ok: r.agree })}><RichMathText text={fill(config.tauOkLine, { op: st.opWords.label })} /></p>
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
