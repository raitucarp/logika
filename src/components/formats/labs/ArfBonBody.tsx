"use client";

import React from "react";
import { map } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { bonSetsTex, bonWorkTex, classWorkTex, tauBonTex } from "./arf-twin-tex";
import type { ArfTwinState } from "./use-arf-twin";
import { LAB_STACKS } from "./lab-looks";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfBonBodyProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

/** A value with a true minus sign, for the lines under the formulas. */
export const signedWord = (v: number) => (v < 0 ? `−${-v}` : String(v));

const ARF_BON_BODY_CENTER_TEX_BOX = { className: arf.texBox({ align: "center" }) } as const;

/**
 * Ulu against Mang Dullah's bon book: classes [a, b] by Ulu's rules, signed naturals ⟨s, n⟩ by the book's rules by
 * cases; τ carries Ulu's answer onto the book's. Below, the same x as two sets: an infinite class against a pair.
 */
export function ArfBonBody({ config, tex, st }: ArfBonBodyProps) {
  const r = st.bon;
  const sides = [
    {
      who: "ulu" as const,
      title: config.uluTitle,
      note: config.uluNote,
      rule: st.opWords.uluRuleTex,
      work: classWorkTex(tex.intClass, st.op, st.xRep, st.yRep, r.ulu),
      leq: r.ulu,
    },
    {
      who: "ilir" as const,
      title: st.rivalWords.title,
      note: st.rivalWords.note,
      rule: st.opWords.bonRuleTex,
      work: bonWorkTex(st.tx, st.ty, r),
      leq: r.bon,
    },
  ];
  const tauLine = tauBonTex(tex, r);
  const sets = bonSetsTex(tex, st.x, st.tx);

  const sideBoxes = map(sides, ({ leq, who, title, note, rule, work }) => {
    const orderWord = leq ? config.trueWord : config.falseWord;
    const orderLine = typeof leq === "boolean" ? <p className={arf.kind()}>{orderWord}</p> : null;
    return (
      <div key={who} className={arf.side({ who })}>
        <span className={arf.sideTitle({ who })}>{title}</span>
        <RichLine className={arf.stepHead()} text={note} />
        <FormulaBox className={arf.texBox()} tex={rule} />
        <FormulaBox className={arf.texBox()} tex={work} />
        {orderLine}
      </div>
    );
  });
  const tauBox = tauLine ? <FormulaBox className={ARF_BON_BODY_CENTER_TEX_BOX.className} tex={tauLine} /> : null;
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arf.layout()}>{sideBoxes}</div>
      <LabelledRow className={arf.panel()} label={config.tauTitle} labelClassName={arf.stepHead()}>
        <FormulaBox className={ARF_BON_BODY_CENTER_TEX_BOX.className} tex={st.rivalWords.tauTex} />
        {tauBox}
        <RichLine className={arf.verdict({ ok: r.isAgreed })} text={fill(config.tauOkLine, { op: st.opWords.label })} />
      </LabelledRow>
      <LabelledRow className={arf.panel()} label={config.setsTitle} labelClassName={arf.stepHead()}>
        <FormulaBox className={arf.texBox()} tex={sets.ulu} />
        <FormulaBox className={arf.texBox()} tex={sets.bon} />
        <RichLine className={arf.note()} text={fill(config.bonSetsLine, { x: signedWord(st.x) })} />
      </LabelledRow>
    </div>
  );
}
