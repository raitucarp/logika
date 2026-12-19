"use client";

import React, { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { EnmAnswersCopy, EnmBenchConfig, EnmNames, EnmRule, EnmTarget } from "@/data/schema/enumeration-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EnmDoorStrip } from "./EnmDoorStrip";
import { EnmBenchChecks } from "./EnmBenchChecks";
import { answerFor, doorViews } from "./enm-answer";
import { readOrder } from "./enm-check-math";
import { listTex, listTokens } from "./enm-math";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

interface EnmBenchCardProps {
  readonly config: EnmBenchConfig;
  readonly rules: EnmRule[];
  readonly targets: EnmTarget[];
  readonly answers: EnmAnswersCopy;
  readonly names: EnmNames;
}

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
      <button key={id} type="button" onClick={chooseRule} className={lab.toggle({ active: id === rule.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const targetButtons = map(targets, ({ id, label }) => {
    const chooseTarget = () => setTargetId(id);
    return (
      <button key={id} type="button" onClick={chooseTarget} className={lab.toggle({ active: id === target.id, outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={enm.row()}>
        <span className={lab.label()}>{config.rulesLabel}</span>
        {ruleButtons}
      </div>
      <div className={enm.row()}>
        <span className={lab.label()}>{config.targetsLabel}</span>
        {targetButtons}
      </div>

      <div className={enm.rule()}>
        <MathTex tex={`${rule.tex} \\qquad ${set} = ${target.tex}`} display />
      </div>
      <p className={enm.note()}><RichMathText text={rule.note} /></p>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.listLabel}</span>
        <div className={enm.rule()}>
          <MathTex tex={`${fn}(1), ${fn}(2), ${fn}(3), \\dots \\;=\\; ${listTex(listTokens(rule.id, config.listLength))}`} />
        </div>
      </div>

      <div className="space-y-2">
        <span className={lab.label({ size: "xs", caps: true })}>{config.stripLabel}</span>
        <EnmDoorStrip doors={doors} picked={picked} stairLabel={answers.stairLabel} onPick={setPicked} />
      </div>

      <div className={enm.layout()}>
        <div className="space-y-2">
          <span className={lab.label({ size: "xs", caps: true })}>{config.askLabel}</span>
          <p className={enm.answer({ tone: answer?.tone ?? "idle" })}>
            <RichMathText text={answer?.text ?? answers.idle} />
          </p>
        </div>
        <EnmBenchChecks copy={config.checks} reading={reading} />
      </div>
    </section>
  );
}
