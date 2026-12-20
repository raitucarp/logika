"use client";

import React, { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { EnmAnswersCopy, EnmBenchConfig, EnmNames, EnmRule, EnmTarget } from "@/data/schema/enumeration-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnmDoorStrip } from "./EnmDoorStrip";
import { EnmBenchChecks } from "./EnmBenchChecks";
import { answerFor, doorViews } from "./enm-answer";
import { readOrder } from "./enm-check-math";
import { listTex, listTokens } from "./enm-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

interface EnmBenchCardProps {
  readonly config: EnmBenchConfig;
  readonly rules: EnmRule[];
  readonly targets: EnmTarget[];
  readonly answers: EnmAnswersCopy;
  readonly names: EnmNames;
}

const ENM_BENCH_CARD_RULE = { display: true } as const;

/** Lab 1 · the calling-order bench: pick a rule and a set of families, see the doors light up, and ask at which turn a door is called. */
export function EnmBenchCard({ config, rules, targets, answers, names }: EnmBenchCardProps) {
  const [ruleId, setRuleId] = useState(config.startRule);
  const [targetId, setTargetId] = useState(config.startTarget);
  const [picked, setPicked] = useState<number | null>(null);

  const rule = find(rules, { id: ruleId }) ?? rules[0];
  const target = find(targets, { id: targetId }) ?? targets[0];
  const xs = useMemo(() => range(config.doorMin, config.doorMax + 1), [config.doorMin, config.doorMax]);
  const doors = doorViews(rule.id, target.id, xs, answers);
  const reading = readOrder(rule.id, target.id, config.listLength);
  const answer = picked === null ? null : answerFor(rule.id, target.id, picked, answers);
  const { fn, set } = names;

  const ruleButtons = map(rules, ({ id, label }) => {
    const chooseRule = () => setRuleId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === rule.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const targetButtons = map(targets, ({ id, label }) => {
    const chooseTarget = () => setTargetId(id);
    const targetButtonClassName = lab.toggle({ active: id === target.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTarget} className={targetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleTex = `${rule.tex} \\qquad ${set} = ${target.tex}`;
  const firstTermsTex = `${fn}(1), ${fn}(2), ${fn}(3), \\dots \\;=\\; ${listTex(listTokens(rule.id, config.listLength))}`;
  const answerBoxClassName = enm.answer({ tone: answer?.tone ?? "idle" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={enm.row()} label={config.rulesLabel}>
        {ruleButtons}
      </LabelledRow>
      <LabelledRow className={enm.row()} label={config.targetsLabel}>
        {targetButtons}
      </LabelledRow>

      <div className={enm.rule()}>
        <MathTex tex={ruleTex} {...ENM_BENCH_CARD_RULE} />
      </div>
      <RichLine className={enm.note()} text={rule.note} />

      <LabelledRow className={LAB_STACKS.regular} label={config.listLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <FormulaBox className={enm.rule()} tex={firstTermsTex} />
      </LabelledRow>

      <LabelledRow className={LAB_STACKS.regular} label={config.stripLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <EnmDoorStrip doors={doors} picked={picked} stairLabel={answers.stairLabel} onPick={setPicked} />
      </LabelledRow>

      <div className={enm.layout()}>
        <LabelledRow className={LAB_STACKS.regular} label={config.askLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
          <RichLine className={answerBoxClassName} text={answer?.text ?? answers.idle} />
        </LabelledRow>
        <EnmBenchChecks copy={config.checks} reading={reading} />
      </div>
    </LabCard>
  );
}
