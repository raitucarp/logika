"use client";

import React, { useMemo, useState } from "react";
import { PiPlayBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { filter, find, groupBy, includes, join, map, mapValues } from "lodash-es";
import type {
  EnumerationAnswersCopy,
  EnumerationBetangConfiguration,
  EnumerationRule,
} from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnumerationBetang3D } from "./EnumerationBetang3D";
import { runnerPath, type BetangRun } from "./enumeration-betang-path";
import { answerFor } from "./enumeration-answer";
import { fillSlots } from "./enumeration-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enumeration } from "./EnumerationLabs.styles";
import type { BetangStop } from "./enumeration-betang-path";

interface EnumerationBetangCardProps {
  readonly configuration: EnumerationBetangConfiguration;
  readonly rules: EnumerationRule[];
  readonly answers: EnumerationAnswersCopy;
  readonly doorMin: number;
  readonly doorMax: number;
}

const ENUMERATION_BETANG_CARD_GAP_PATH_CHIP = { className: enumeration.pathChip({ tone: "gap" }) } as const;

interface PathReadoutProps {
  readonly run: BetangRun;
  readonly configuration: EnumerationBetangConfiguration;
  readonly choices: EnumerationRule[];
  readonly ruleId: "shift" | "identity" | "double" | "odd" | "square" | "hop" | "twice" | "oddsEvens" | "countdown";
}

/** The rule and the houses visited so far. */
function PathReadout({ run, configuration, choices, ruleId }: PathReadoutProps) {
  const rule = find(choices, { id: ruleId }) ?? choices[0];
  const ruleLine = rule ? <FormulaBox className={enumeration.rule()} tex={rule.tex} /> : null;
  const renderStop = ({ turn, x }: BetangStop) => (
    <span key={turn} className={enumeration.pathChip()}>
      {fillSlots(configuration.pathItem, { n: turn, x })}
    </span>
  );
  const stopChips = map(run.stops, renderStop);
  const runOffChip = run.isRunOff ? <span {...ENUMERATION_BETANG_CARD_GAP_PATH_CHIP}>…</span> : null;
  return (
    <div className={LAB_STACKS.regular}>
      {ruleLine}
      <span className={LAB_LOOKS.smallCapsLabel}>{configuration.pathLabel}</span>
      <div className={enumeration.pathList()}>
        {stopChips}
        {runOffChip}
      </div>
    </div>
  );
}

const increaseRunId = (current: number) => current + 1;

/** Lab 3 · the longhouse in 3D: Tingang follows a calling order door by door, hopping across the staircase for the integers. */
export function EnumerationBetangCard({ configuration, rules, answers, doorMin, doorMax }: EnumerationBetangCardProps) {
  const choices = useMemo(() => {
    const isInRules = ({ id }: EnumerationRule) => includes(configuration.rules, id);
    return filter(rules, isInRules);
  }, [rules, configuration.rules]);
  const [ruleId, setRuleId] = useState(choices[0]?.id ?? "identity");
  const [runId, setRunId] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const run = useMemo(() => runnerPath(ruleId, doorMin, doorMax), [ruleId, doorMin, doorMax]);
  const badges = useMemo(() => {
    const fillSlotsStops = (stops: BetangStop[]) => fillSlots(answers.turnBadge, { n: join(map(stops, "turn"), ",") });
    return mapValues(groupBy(run.stops, "x"), fillSlotsStops);
  }, [run, answers.turnBadge]);
  const view = useMemo(() => ({ runId }), [runId]);
  const answer = picked === null ? null : answerFor(ruleId, "int", picked, answers);

  const choose = (id: typeof ruleId) => {
    setRuleId(id);
    setRunId(0);
  };
  const renderRuleButton = ({ id, label }: EnumerationRule) => {
    const chooseRule = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === ruleId })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const ruleButtons = map(choices, renderRuleButton);
  const runOnce = () => setRunId(increaseRunId);
  const resetRun = () => setRunId(0);
  const pickedTag = picked === null ? null : fillSlots(configuration.pickedTemplate, { x: picked });

  const runNoteText = configuration.runNotes[ruleId] ?? "";
  const runNote = configuration.runNotes[ruleId] ? (
    <RichLine className={enumeration.note()} text={runNoteText} />
  ) : null;
  const answerBoxClassName = enumeration.answer({ tone: answer?.tone ?? "idle" });
  const answerText = answer?.text ?? answers.idle;
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={enumeration.row()} label={configuration.rulesLabel}>
        {ruleButtons}
      </LabelledRow>
      <div className={enumeration.row()}>
        <LabAction icon={PiPlayBold} label={configuration.playLabel} onClick={runOnce} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={resetRun} />
      </div>

      <EnumerationBetang3D
        doorMin={doorMin}
        doorMax={doorMax}
        run={run}
        badges={badges}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={setPicked}
      />

      <div className={enumeration.layout()}>
        <PathReadout run={run} configuration={configuration} choices={choices} ruleId={ruleId} />
        <div className={LAB_STACKS.regular}>
          {runNote}
          <RichLine className={answerBoxClassName} text={answerText} />
        </div>
      </div>
    </LabCard>
  );
}
