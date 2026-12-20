"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { depthOf, intN, natN, nodeKey, num, ratN } from "./arf-sets";
import { embedTex, zerosTex } from "./arf-odd-tex";
import { ZigStepper } from "./ZigStepper";
import type { ArfTwinState } from "./use-arf-twin";
import { LAB_STACKS } from "./lab-looks";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfOddPanelProps {
  readonly config: ArfTwinConfig;
  readonly tex: ArfTex;
  readonly st: ArfTwinState;
}

/** The natural n, the integer n_ℤ and the rational n_ℚ as nodes; the real n_ℝ is one brace above n_ℚ. */
function standIns(n: number) {
  const nodes = [num(natN(n)), num(intN(n)), num(ratN(n, 1))];
  const depths = map(nodes, (x) => depthOf(x, "kuratowski"));
  const keys = map(nodes, (x) => nodeKey(x, "kuratowski"));
  return { depths: [...depths, depths[2] + 1], isAllDifferent: uniq([...keys, `real-of-${keys[2]}`]).length === 4 };
}

const ARF_ODD_PANEL = {
  conditions: { className: "min-w-0 space-y-1.5" },
  okVerdict: { className: arf.verdict({ ok: true }) },
} as const;

/**
 * The oddity tab: the natural n and the three objects built to stand for it, n_ℤ, n_ℚ and n_ℝ, are four different
 * sets at depths 0, 3, 6 and 7; so no natural number is an integer and ℕ ⊆ ℚ fails as written. What survives is the
 * embedding n ↦ n_ℚ, which keeps every sum, product and comparison.
 */
export function ArfOddPanel({ config, tex, st }: ArfOddPanelProps) {
  const words = config.odd;
  const lines = zerosTex(tex, st.n);
  const info = standIns(st.n);
  const checks = embedTex(tex, st.m, st.n);
  const rows = [checks.add, checks.mul, checks.leq];

  const rowLines = map(lines, (line, i) => {
    const depthClassName = arf.depth({ tone: i === 0 ? "teal" : "plain" });
    return (
      <div key={i} className={arf.condRow()}>
        <span className={arf.stepHead()}>
          {words.rowNames[i]} <span className={depthClassName}>{fill(words.depthTag, { d: info.depths[i] })}</span>
        </span>
        <FormulaBox className={arf.texBox()} tex={line} />
      </div>
    );
  });
  const claimItems = map(words.claims, ({ holds, tex, why }, i) => {
    const claimTag = holds ? words.trueTag : words.falseTag;
    return (
      <div key={i} className={arf.claim()}>
        <MathTex tex={fill(tex, { n: st.n })} />
        <span className={arf.claimTag({ holds })}>{claimTag}</span>
        <span className={arf.why()}>
          <RichMathText text={fill(why, { n: st.n })} />
        </span>
      </div>
    );
  });
  const conditionRows = map(rows, (pair, i) => {
    const conditionBoxes = map(pair, (l) => <FormulaBox key={l} className={arf.texBox()} tex={l} />);
    return (
      <LabelledRow key={i} className={arf.condRow()} label={words.conditions[i]} labelClassName={arf.stepHead()}>
        <div {...ARF_ODD_PANEL.conditions}>{conditionBoxes}</div>
      </LabelledRow>
    );
  });
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arf.row()}>
        <ZigStepper label={words.nLabel} value={st.n} max={config.max} onChange={st.setN} />
      </div>
      <div className={LAB_STACKS.regular}>{rowLines}</div>
      <RichLine className={arf.verdict({ ok: !info.isAllDifferent })} text={fill(words.differLine, { n: st.n })} />

      <LabelledRow className={LAB_STACKS.regular} label={words.claimsTitle} labelClassName={arf.stepHead()}>
        {claimItems}
      </LabelledRow>

      <LabelledRow className={LAB_STACKS.regular} label={words.embedTitle} labelClassName={arf.stepHead()}>
        <ZigStepper label={words.mLabel} value={st.m} max={config.max} onChange={st.setM} />
        {conditionRows}
        <RichLine className={ARF_ODD_PANEL.okVerdict.className} text={words.embedOkLine} />
      </LabelledRow>
    </div>
  );
}
