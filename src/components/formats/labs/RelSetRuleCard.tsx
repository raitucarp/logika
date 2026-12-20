"use client";

import React, { useState } from "react";
import { find, map, range } from "lodash-es";
import type { RelSetRuleConfig, RelSetRuleId, RelSetRule } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey, fillTex, relationKeys, ruleTest } from "./relset-math";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";

const windowTex = (n: number) => (n <= 3 ? `\\{${range(n).join(", ")}\\}` : `\\{0, 1, \\dots, ${n - 1}\\}`);

interface RuleReadoutProps {
  readonly config: RelSetRuleConfig;
  readonly rule: RelSetRule;
  readonly keys: string[];
  readonly n: number;
  readonly focus: GridCell;
  readonly labels: string[];
}

/** The pair pointed at, and the relation inside the window. */
function RuleReadout({ config, rule, keys, n, focus, labels }: RuleReadoutProps) {
  const isHolding = focus !== null && keys.includes(cellKey(focus.i, focus.j));
  const readoutTex = focus
    ? fillTex(isHolding ? config.holdsTemplate : config.failsTemplate, {
        claim: fillTex(rule.instanceTex, { n: labels[focus.i], m: labels[focus.j] }),
        n: labels[focus.i],
        m: labels[focus.j],
        R: rule.symbolTex,
      })
    : null;
  const iffTex = fillTex(config.iffTemplate, { claim: fillTex(rule.instanceTex, { n: "n", m: "m" }), R: rule.symbolTex });
  const focusTone = isHolding ? "member" : "outsider";
  const readoutClassName = s.readout({ tone: readoutTex === null ? "idle" : focusTone });
  const readoutBody = readoutTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={readoutTex} />;
  const shareTex = `${keys.length} \\;/\\; ${n * n}`;
  return (
    <div className={s.panel()}>
      <div className={readoutClassName}>{readoutBody}</div>
      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.iffLabel}</div>
        <FormulaBox className={s.formula()} tex={iffTex} />
      </div>
      <LabelledRow className={s.count()} label={config.countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <MathTex tex={shareTex} />
      </LabelledRow>
      <RichLine className={s.note()} text={config.windowNote} />
    </div>
  );
}

/** Experiment 2 · a rule on a window of ℕ dyes exactly the cells it holds for: rule ↔ set of pairs. */
export function RelSetRuleCard({ config }: { readonly config: RelSetRuleConfig }) {
  const [ruleId, setRuleId] = useState<RelSetRuleId>(config.rules[0]?.id ?? "lt");
  const [n, setN] = useState(config.windowSizes[1] ?? config.windowSizes[0] ?? 6);
  const [focus, setFocus] = useState<GridCell>(null);

  const rule = find(config.rules, { id: ruleId }) ?? config.rules[0];
  const labels = map(range(n), String);
  const keys = relationKeys(n, ruleTest(rule.id));

  const ruleButtons = map(config.rules, ({ id, label }) => {
    const chooseRule = () => setRuleId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === rule.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const sizeButtons = map(config.windowSizes, (k) => {
    const chooseSize = () => setN(k);
    const sizeButtonClassName = lab.toggle({ active: n === k, shape: "circle" });
    return (
      <button key={k} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {k}
      </button>
    );
  });
  const gridDensity = n > 6 ? "dense" : "roomy";

  const windowSetTex = `W = ${windowTex(n)}`;

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />

      <div className={s.controlGroup()}>{ruleButtons}</div>

      <div className={s.controls()}>
        <LabelledRow className={s.controlGroup()} label={config.windowLabel}>
          {sizeButtons}
        </LabelledRow>
        <span className={LAB_BADGES.selection}>
          <MathTex tex={windowSetTex} />
        </span>
      </div>

      <FormulaBox className={s.formula()} tex={rule.setTex} />

      <div className={s.layout()}>
        <RelSetPairGrid
          labels={labels}
          onKeys={keys}
          cornerLabel={config.cornerLabel}
          focus={focus}
          density={gridDensity}
          onFocus={setFocus}
        />
        <RuleReadout config={config} rule={rule} keys={keys} n={n} focus={focus} labels={labels} />
      </div>
    </section>
  );
}
