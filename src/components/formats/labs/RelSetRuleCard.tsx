"use client";

import React, { useState } from "react";
import { find, map, range } from "lodash-es";
import type { RelSetRuleConfig, RelSetRuleId } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey, fillTex, relationKeys, ruleTest } from "./relset-math";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

const windowTex = (n: number) => (n <= 3 ? `\\{${range(n).join(", ")}\\}` : `\\{0, 1, \\dots, ${n - 1}\\}`);

/** Experiment 2 · a rule on a window of ℕ dyes exactly the cells it holds for: rule ↔ set of pairs. */
export function RelSetRuleCard({ config }: { config: RelSetRuleConfig }) {
  const [ruleId, setRuleId] = useState<RelSetRuleId>(config.rules[0]?.id ?? "lt");
  const [n, setN] = useState(config.windowSizes[1] ?? config.windowSizes[0] ?? 6);
  const [focus, setFocus] = useState<GridCell>(null);

  const rule = find(config.rules, { id: ruleId }) ?? config.rules[0];
  const labels = map(range(n), String);
  const keys = relationKeys(n, ruleTest(rule.id));
  const holds = focus !== null && keys.includes(cellKey(focus.i, focus.j));
  const readoutTex = focus
    ? fillTex(holds ? config.holdsTemplate : config.failsTemplate, {
        claim: fillTex(rule.instanceTex, { n: labels[focus.i], m: labels[focus.j] }),
        n: labels[focus.i],
        m: labels[focus.j],
        R: rule.symbolTex,
      })
    : null;
  const iffTex = fillTex(config.iffTemplate, { claim: fillTex(rule.instanceTex, { n: "n", m: "m" }), R: rule.symbolTex });

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={s.controlGroup()}>
        {map(config.rules, (r) => (
          <button key={r.id} type="button" onClick={() => setRuleId(r.id)} className={lab.toggle({ active: r.id === rule.id })}>
            <RichMathText text={r.label} />
          </button>
        ))}
      </div>

      <div className={s.controls()}>
        <div className={s.controlGroup()}>
          <span className={lab.label()}>{config.windowLabel}</span>
          {map(config.windowSizes, (k) => (
            <button key={k} type="button" onClick={() => setN(k)} className={lab.toggle({ active: n === k, shape: "circle" })}>
              {k}
            </button>
          ))}
        </div>
        <span className={lab.badge({ tone: "selection" })}><MathTex tex={`W = ${windowTex(n)}`} /></span>
      </div>

      <div className={s.formula()}><MathTex tex={rule.setTex} /></div>

      <div className={s.layout()}>
        <RelSetPairGrid
          labels={labels}
          onKeys={keys}
          cornerLabel={config.cornerLabel}
          focus={focus}
          density={n > 6 ? "dense" : "roomy"}
          onFocus={setFocus}
        />
        <div className={s.panel()}>
          <div className={s.readout({ tone: readoutTex === null ? "idle" : holds ? "member" : "outsider" })}>
            {readoutTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={readoutTex} />}
          </div>
          <div className="space-y-1.5">
            <div className={lab.label({ size: "xs", caps: true })}>{config.iffLabel}</div>
            <div className={s.formula()}><MathTex tex={iffTex} /></div>
          </div>
          <div className={s.count()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.countLabel}</span>
            <MathTex tex={`${keys.length} \\;/\\; ${n * n}`} />
          </div>
          <p className={s.note()}><RichMathText text={config.windowNote} /></p>
        </div>
      </div>
    </section>
  );
}
