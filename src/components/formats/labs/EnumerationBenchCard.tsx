"use client";

import React, { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type {
  EnumerationAnswersCopy,
  EnumerationBenchConfiguration,
  EnumerationNames,
  EnumerationRule,
  EnumerationTarget,
} from "@/data/schema/enumeration-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnumerationDoorStrip } from "./EnumerationDoorStrip";
import { EnumerationBenchChecks } from "./EnumerationBenchChecks";
import { answerFor, doorViews } from "./enumeration-answer";
import { readOrder } from "./enumeration-check-math";
import { listTex, listTokens } from "./enumeration-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enumeration } from "./EnumerationLabs.styles";

interface EnumerationBenchCardProps {
  readonly configuration: EnumerationBenchConfiguration;
  readonly rules: EnumerationRule[];
  readonly targets: EnumerationTarget[];
  readonly answers: EnumerationAnswersCopy;
  readonly names: EnumerationNames;
}

const ENUMERATION_BENCH_CARD_RULE = { display: true } as const;

/** Lab 1 · the calling-order bench: pick a rule and a set of families, see the doors light up, and ask at which turn a door is called. */
export function EnumerationBenchCard({ configuration, rules, targets, answers, names }: EnumerationBenchCardProps) {
  const [ruleId, setRuleId] = useState(configuration.startRule);
  const [targetId, setTargetId] = useState(configuration.startTarget);
  const [picked, setPicked] = useState<number | null>(null);

  const rule = find(rules, { id: ruleId }) ?? rules[0];
  const target = find(targets, { id: targetId }) ?? targets[0];
  const xValues = useMemo(
    () => range(configuration.doorMin, configuration.doorMax + 1),
    [configuration.doorMin, configuration.doorMax]
  );
  const doors = doorViews(rule.id, target.id, xValues, answers);
  const reading = readOrder(rule.id, target.id, configuration.listLength);
  const answer = picked === null ? null : answerFor(rule.id, target.id, picked, answers);
  const { enumeration: otherEnumeration, set } = names;
  const renderRuleButton = ({ id, label }: EnumerationRule) => {
    const chooseRule = () => setRuleId(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === rule.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const ruleButtons = map(rules, renderRuleButton);
  const renderTargetButton = ({ id, label }: EnumerationTarget) => {
    const chooseTarget = () => setTargetId(id);
    const targetButtonClassName = lab.toggle({ active: id === target.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTarget} className={targetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const targetButtons = map(targets, renderTargetButton);
  const ruleTex = `${rule.tex} \\qquad ${set} = ${target.tex}`;
  const firstTermsTex = `${otherEnumeration}(1), ${otherEnumeration}(2), ${otherEnumeration}(3), \\dots \\;=\\; ${listTex(listTokens(rule.id, configuration.listLength))}`;
  const answerBoxClassName = enumeration.answer({ tone: answer?.tone ?? "idle" });
  const answerText = answer?.text ?? answers.idle;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={enumeration.row()} label={configuration.rulesLabel}>
        {ruleButtons}
      </LabelledRow>
      <LabelledRow className={enumeration.row()} label={configuration.targetsLabel}>
        {targetButtons}
      </LabelledRow>

      <div className={enumeration.rule()}>
        <MathTex tex={ruleTex} {...ENUMERATION_BENCH_CARD_RULE} />
      </div>
      <RichLine className={enumeration.note()} text={rule.note} />

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.listLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <FormulaBox className={enumeration.rule()} tex={firstTermsTex} />
      </LabelledRow>

      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.stripLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <EnumerationDoorStrip doors={doors} picked={picked} stairLabel={answers.stairLabel} onPick={setPicked} />
      </LabelledRow>

      <div className={enumeration.layout()}>
        <LabelledRow
          className={LAB_STACKS.regular}
          label={configuration.askLabel}
          labelClassName={LAB_LOOKS.smallCapsLabel}
        >
          <RichLine className={answerBoxClassName} text={answerText} />
        </LabelledRow>
        <EnumerationBenchChecks copy={configuration.checks} reading={reading} />
      </div>
    </LabCard>
  );
}
