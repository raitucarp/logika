"use client";

import React from "react";
import { map, uniq } from "lodash-es";
import type { ArfTex, ArfTwinConfig } from "@/data/schema/arith-reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { depthOf, intN, natN, nodeKey, num, ratN } from "./arf-sets";
import { embedTex, zerosTex } from "./arf-odd-tex";
import { ZigStepper } from "./ZigStepper";
import type { ArfTwinState } from "./use-arf-twin";
import { arf } from "./ArithReflectionsLabs.styles";

interface ArfOddPanelProps {
  config: ArfTwinConfig;
  tex: ArfTex;
  st: ArfTwinState;
}

/** The natural n, the integer n_ℤ and the rational n_ℚ as nodes; the real n_ℝ is one brace above n_ℚ. */
function standIns(n: number) {
  const nodes = [num(natN(n)), num(intN(n)), num(ratN(n, 1))];
  const depths = map(nodes, (x) => depthOf(x, "kuratowski"));
  const keys = map(nodes, (x) => nodeKey(x, "kuratowski"));
  return { depths: [...depths, depths[2] + 1], allDifferent: uniq([...keys, `real-of-${keys[2]}`]).length === 4 };
}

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

  return (
    <div className="space-y-4">
      <div className={arf.row()}>
        <ZigStepper label={words.nLabel} value={st.n} max={config.max} onChange={st.setN} />
      </div>
      <div className="space-y-2">
        {map(lines, (line, i) => (
          <div key={i} className={arf.condRow()}>
            <span className={arf.stepHead()}>
              {words.rowNames[i]} <span className={arf.depth({ tone: i === 0 ? "teal" : "plain" })}>{fill(words.depthTag, { d: info.depths[i] })}</span>
            </span>
            <div className={arf.texBox()}><MathTex tex={line} /></div>
          </div>
        ))}
      </div>
      <p className={arf.verdict({ ok: !info.allDifferent })}><RichMathText text={fill(words.differLine, { n: st.n })} /></p>

      <div className="space-y-2">
        <span className={arf.stepHead()}>{words.claimsTitle}</span>
        {map(words.claims, (c, i) => (
          <div key={i} className={arf.claim()}>
            <MathTex tex={fill(c.tex, { n: st.n })} />
            <span className={arf.claimTag({ holds: c.holds })}>{c.holds ? words.trueTag : words.falseTag}</span>
            <span className={arf.why()}><RichMathText text={fill(c.why, { n: st.n })} /></span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <span className={arf.stepHead()}>{words.embedTitle}</span>
        <ZigStepper label={words.mLabel} value={st.m} max={config.max} onChange={st.setM} />
        {map(rows, (pair, i) => (
          <div key={i} className={arf.condRow()}>
            <span className={arf.stepHead()}>{words.conditions[i]}</span>
            <div className="min-w-0 space-y-1.5">
              {map(pair, (l) => <div key={l} className={arf.texBox()}><MathTex tex={l} /></div>)}
            </div>
          </div>
        ))}
        <p className={arf.verdict({ ok: true })}><RichMathText text={words.embedOkLine} /></p>
      </div>
    </div>
  );
}
