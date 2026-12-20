"use client";

import React, { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { filter, find, groupBy, includes, join, map, mapValues } from "lodash-es";
import type { EnmAnswersCopy, EnmBetangConfig, EnmRule } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnmBetang3D } from "./EnmBetang3D";
import { runnerPath, type BetangRun } from "./enm-betang-path";
import { answerFor } from "./enm-answer";
import { fillSlots } from "./enm-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

interface EnmBetangCardProps {
  readonly config: EnmBetangConfig;
  readonly rules: EnmRule[];
  readonly answers: EnmAnswersCopy;
  readonly dMin: number;
  readonly dMax: number;
}

const ENM_BETANG_CARD_GAP_PATH_CHIP = { className: enm.pathChip({ tone: "gap" }) } as const;

interface PathReadoutProps {
  readonly run: BetangRun;
  readonly config: EnmBetangConfig;
  readonly choices: EnmRule[];
  readonly ruleId: "shift" | "identity" | "double" | "odd" | "square" | "hop" | "twice" | "oddsEvens" | "countdown";
}

/** The rule and the houses visited so far. */
function PathReadout({ run, config, choices, ruleId }: PathReadoutProps) {
  const rule = find(choices, { id: ruleId }) ?? choices[0];
  const ruleLine = rule ? <FormulaBox className={enm.rule()} tex={rule.tex} /> : null;
  const stopChips = map(run.stops, ({ n, x }) => (
    <span key={n} className={enm.pathChip()}>
      {fillSlots(config.pathItem, { n, x })}
    </span>
  ));
  const runOffChip = run.isRunOff ? <span {...ENM_BETANG_CARD_GAP_PATH_CHIP}>…</span> : null;
  return (
    <div className={LAB_STACKS.regular}>
      {ruleLine}
      <span className={LAB_LOOKS.smallCapsLabel}>{config.pathLabel}</span>
      <div className={enm.pathList()}>
        {stopChips}
        {runOffChip}
      </div>
    </div>
  );
}

/** Lab 3 · the longhouse in 3D: Tingang follows a calling order door by door, hopping across the staircase for the integers. */
export function EnmBetangCard({ config, rules, answers, dMin, dMax }: EnmBetangCardProps) {
  const choices = useMemo(() => filter(rules, ({ id }) => includes(config.rules, id)), [rules, config.rules]);
  const [ruleId, setRuleId] = useState(choices[0]?.id ?? "identity");
  const [runId, setRunId] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const run = useMemo(() => runnerPath(ruleId, dMin, dMax), [ruleId, dMin, dMax]);
  const badges = useMemo(
    () => mapValues(groupBy(run.stops, "x"), (stops) => fillSlots(answers.turnBadge, { n: join(map(stops, "n"), ",") })),
    [run, answers.turnBadge],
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
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === ruleId })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const runOnce = () => setRunId((k) => k + 1);
  const resetRun = () => setRunId(0);
  const pickedTag = picked === null ? null : fillSlots(config.pickedTemplate, { x: picked });

  const runNoteText = config.runNotes[ruleId] ?? "";
  const runNote = config.runNotes[ruleId] ? <RichLine className={enm.note()} text={runNoteText} /> : null;
  const answerBoxClassName = enm.answer({ tone: answer?.tone ?? "idle" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={enm.row()} label={config.rulesLabel}>
        {ruleButtons}
      </LabelledRow>
      <div className={enm.row()}>
        <LabAction icon={Play} label={config.playLabel} onClick={runOnce} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={resetRun} />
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
        <PathReadout run={run} config={config} choices={choices} ruleId={ruleId} />
        <div className={LAB_STACKS.regular}>
          {runNote}
          <RichLine className={answerBoxClassName} text={answer?.text ?? answers.idle} />
        </div>
      </div>
    </LabCard>
  );
}
