"use client";

import { useState } from "react";
import { find, map, range } from "lodash-es";
import type { RelationSetRuleId, RelationSetRule } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RelationSetPairGrid, type GridCell } from "./RelationSetPairGrid";
import { cellKey, fillTex, relationKeys, ruleTest } from "./relation-set-math";
import { LAB_BADGES, LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";
import type { RelationSetRuleCardProps, RuleReadoutProps } from "./relation-set-rule-card-types";

const windowTex = (windowSize: number) =>
  windowSize <= 3 ? `\\{${range(windowSize).join(", ")}\\}` : `\\{0, 1, \\dots, ${windowSize - 1}\\}`;

/** The pair pointed at, and the relation inside the window. */
function RuleReadout({ configuration, rule, keys, windowSize, focus, labels }: RuleReadoutProps) {
  const isHolding = focus !== null && keys.includes(cellKey(focus.row, focus.column));
  const readoutTex = focus
    ? fillTex(isHolding ? configuration.holdsTemplate : configuration.failsTemplate, {
        claim: fillTex(rule.instanceTex, { n: labels[focus.row], m: labels[focus.column] }),
        n: labels[focus.row],
        m: labels[focus.column],
        R: rule.symbolTex,
      })
    : null;
  const ifAndOnlyIfTex = fillTex(configuration.ifAndOnlyIfTemplate, {
    claim: fillTex(rule.instanceTex, { n: "n", m: "m" }),
    R: rule.symbolTex,
  });
  const focusTone = isHolding ? "member" : "outsider";
  const readoutClassName = otherRelationSet.readout({ tone: readoutTex === null ? "idle" : focusTone });
  const readoutBody =
    readoutTex === null ? <RichMathText text={configuration.pickPrompt} /> : <MathTex tex={readoutTex} />;
  const shareTex = `${keys.length} \\;/\\; ${windowSize * windowSize}`;
  return (
    <div className={otherRelationSet.panel()}>
      <div className={readoutClassName}>{readoutBody}</div>
      <div className={LAB_STACKS.close}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.ifAndOnlyIfLabel}</div>
        <FormulaBox className={otherRelationSet.formula()} tex={ifAndOnlyIfTex} />
      </div>
      <LabelledRow
        className={otherRelationSet.count()}
        label={configuration.countLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <MathTex tex={shareTex} />
      </LabelledRow>
      <RichLine className={otherRelationSet.note()} text={configuration.windowNote} />
    </div>
  );
}

/** Experiment 2 · a rule on a window of ℕ dyes exactly the cells it holds for: rule ↔ set of pairs. */
export function RelationSetRuleCard({ configuration }: RelationSetRuleCardProps) {
  const [ruleId, setRuleId] = useState<RelationSetRuleId>(configuration.rules[0]?.id ?? "lt");
  const [windowSize, setWindowSize] = useState(configuration.windowSizes[1] ?? configuration.windowSizes[0] ?? 6);
  const [focus, setFocus] = useState<GridCell>(null);

  const rule = find(configuration.rules, { id: ruleId }) ?? configuration.rules[0];
  const labels = map(range(windowSize), String);
  const keys = relationKeys(windowSize, ruleTest(rule.id));
  const renderRuleButton = ({ id, label }: RelationSetRule) => {
    const chooseRule = () => setRuleId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === rule.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const ruleButtons = map(configuration.rules, renderRuleButton);
  const renderSizeButton = (windowSizeOption: number) => {
    const chooseSize = () => setWindowSize(windowSizeOption);
    const sizeButtonClassName = lab.toggle({ active: windowSize === windowSizeOption, shape: "circle" });
    return (
      <button key={windowSizeOption} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {windowSizeOption}
      </button>
    );
  };
  const sizeButtons = map(configuration.windowSizes, renderSizeButton);
  const gridDensity = windowSize > 6 ? "dense" : "roomy";

  const windowSetTex = `W = ${windowTex(windowSize)}`;

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading
        tone={LAB_TONES.secondary}
        eyebrow={configuration.eyebrow}
        title={configuration.title}
        hint={configuration.hint}
      />

      <div className={otherRelationSet.controlGroup()}>{ruleButtons}</div>

      <div className={otherRelationSet.controls()}>
        <LabelledRow className={otherRelationSet.controlGroup()} label={configuration.windowLabel}>
          {sizeButtons}
        </LabelledRow>
        <span className={LAB_BADGES.selection}>
          <MathTex tex={windowSetTex} />
        </span>
      </div>

      <FormulaBox className={otherRelationSet.formula()} tex={rule.setTex} />

      <div className={otherRelationSet.layout()}>
        <RelationSetPairGrid
          labels={labels}
          onKeys={keys}
          cornerLabel={configuration.cornerLabel}
          focus={focus}
          density={gridDensity}
          onFocus={setFocus}
        />
        <RuleReadout
          configuration={configuration}
          rule={rule}
          keys={keys}
          windowSize={windowSize}
          focus={focus}
          labels={labels}
        />
      </div>
    </section>
  );
}
