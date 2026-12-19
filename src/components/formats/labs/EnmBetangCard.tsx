"use client";

import React, { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { filter, find, groupBy, includes, join, map, mapValues } from "lodash-es";
import type { EnmAnswersCopy, EnmBetangConfig, EnmRule } from "@/data/schema/enumeration-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EnmBetang3D } from "./EnmBetang3D";
import { runnerPath } from "./enm-betang-path";
import { answerFor } from "./enm-answer";
import { fillSlots } from "./enm-math";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

interface EnmBetangCardProps {
  readonly config: EnmBetangConfig;
  readonly rules: EnmRule[];
  readonly answers: EnmAnswersCopy;
  readonly dMin: number;
  readonly dMax: number;
}

/** Lab 3 · the longhouse in 3D: Tingang follows a calling order door by door, hopping across the staircase for the integers. */
export function EnmBetangCard({ config, rules, answers, dMin, dMax }: EnmBetangCardProps) {
  const choices = useMemo(() => filter(rules, ({ id }) => includes(config.rules, id)), [rules, config.rules]);
  const [ruleId, setRuleId] = useState(choices[0]?.id ?? "identity");
  const [runId, setRunId] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const rule = find(choices, { id: ruleId }) ?? choices[0];
  const run = useMemo(() => runnerPath(ruleId, dMin, dMax), [ruleId, dMin, dMax]);
  const badges = useMemo(
    () => mapValues(groupBy(run.stops, "x"), (stops) => fillSlots(answers.turnBadge, { n: join(map(stops, "n"), ",") })),
    [run, answers.turnBadge]
  );
  const view = useMemo(() => ({ runId }), [runId]);
  const answer = picked === null ? null : answerFor(ruleId, "int", picked, answers);

  const choose = (id: typeof ruleId) => {
    setRuleId(id);
    setRunId(0);
  };

  const ruleButtons = map(choices, ({ id, label }) => {
    const chooseRule = () => choose(id);
    return (
      <button key={id} type="button" onClick={chooseRule} className={lab.toggle({ active: id === ruleId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const runOnce = () => setRunId((k) => k + 1);
  const resetRun = () => setRunId(0);
  const pickedTag = picked === null ? null : fillSlots(config.pickedTemplate, { x: picked });
  const ruleLine = rule ? <div className={enm.rule()}><MathTex tex={rule.tex} /></div> : null;
  const stopChips = map(run.stops, ({ n, x }) => <span key={n} className={enm.pathChip()}>{fillSlots(config.pathItem, { n, x })}</span>);
  const runOffChip = run.isRunOff ? <span className={enm.pathChip({ tone: "gap" })}>…</span> : null;
  const runNote = config.runNotes[ruleId] ? <p className={enm.note()}><RichMathText text={config.runNotes[ruleId] ?? ""} /></p> : null;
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
        <button type="button" onClick={runOnce} className={lab.toggle({ outlined: true })}>
          <Play className="mr-1 inline h-3.5 w-3.5" />{config.playLabel}
        </button>
        <button type="button" onClick={resetRun} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
      </div>

      <EnmBetang3D
        dMin={dMin}
        dMax={dMax}
        run={run}
        badges={badges}
        view={view}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={setPicked}
      />

      <div className={enm.layout()}>
        <div className="space-y-2">
          {ruleLine}
          <span className={lab.label({ size: "xs", caps: true })}>{config.pathLabel}</span>
          <div className={enm.pathList()}>
            {stopChips}
            {runOffChip}
          </div>
        </div>
        <div className="space-y-2">
          {runNote}
          <p className={enm.answer({ tone: answer?.tone ?? "idle" })}><RichMathText text={answer?.text ?? answers.idle} /></p>
        </div>
      </div>
    </section>
  );
}
