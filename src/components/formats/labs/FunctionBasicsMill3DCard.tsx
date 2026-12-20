"use client";

import React, { useMemo, useState } from "react";
import { filter, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type {
  FunctionBasicsMillConfiguration,
  FunctionBasicsVerdictCopy,
  FunctionBasicsMapping,
} from "@/data/schema/function-basics-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionBasicsMill3D } from "./FunctionBasicsMill3D";
import { FunctionBasicsVerdictPanel } from "./FunctionBasicsVerdictPanel";
import { arrowsTex, fillSlots, nameOf, namesOf } from "./function-basics-function-math";
import { useFunctionBasicsMapping } from "./use-function-basics-mapping";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { functionBasics } from "./FunctionBasicsLabs.styles";
import type { ArgumentReport } from "./function-basics-function-math";

const FUNCTION_BASICS_MILL_3D_CARD_RUN_BUTTON = {
  type: BUTTON_TYPE,
  className: lab.toggle({ active: true, shape: "block" }),
} as const;

const whenNotRun = () => "idle" as const;
const whenOk = () => "done" as const;
const otherwisePhase = () => "trouble" as const;
const whenIdleStyle = () => prop.note();
const whenDoneStyle = () => prop.success();
const whenTroubleStyle = () => prop.warn();
const renderOutcomeLine = (line: string) => <RichLine key={line} text={line} />;

interface FunctionBasicsMill3DCardProps {
  readonly configuration: FunctionBasicsMillConfiguration;
  readonly verdict: FunctionBasicsVerdictCopy;
}

/** Lab 3: the kincir mill in 3D. Lay chutes from sacks to bakul, then let the sacks roll: a split sack jams the wheel. */
export function FunctionBasicsMill3DCard({ configuration, verdict }: FunctionBasicsMill3DCardProps) {
  const mapping = useFunctionBasicsMapping(configuration.presets);
  const [run, setRun] = useState({ id: 0, signature: "" });
  const signature = arrowsTex(mapping.arrows) + mapping.presetId;
  const runId = run.signature === signature ? run.id : 0;
  const view = useMemo(
    () => ({ arrows: mapping.arrows, runId, picked: mapping.picked }),
    [mapping.arrows, runId, mapping.picked]
  );
  if (!mapping.preset) return null;
  const { preset, report } = mapping;

  const pick = (key: string) => {
    const [kind, id] = split(key, ":");
    if (kind === "d") mapping.pickArgument(id);
    else mapping.pickValue(id);
  };

  const phase = match({ hasRun: runId > 0, isOk: report.isFunction })
    .with({ hasRun: false }, whenNotRun)
    .with({ isOk: true }, whenOk)
    .otherwise(otherwisePhase);
  const whenIdleNote = () => [configuration.idleNote];
  const whenDoneNote = () => [configuration.doneNote];
  const whenTroubleNotes = () => {
    const fillSlotsArgumentReport = ({ id, values }: ArgumentReport) =>
      fillSlots(configuration.jamNote, { x: nameOf(preset.domain, id), values: namesOf(preset.codomain, values) });
    const writeStrandedNote = (id: string) => fillSlots(configuration.strandedNote, { x: nameOf(preset.domain, id) });
    return [
      ...map(filter(report.argumentReports, { status: "many" }), fillSlotsArgumentReport),
      ...map(report.missing, writeStrandedNote),
    ];
  };
  const outcome = match(phase)
    .with("idle", whenIdleNote)
    .with("done", whenDoneNote)
    .with("trouble", whenTroubleNotes)
    .exhaustive();
  const outcomeBox = match(phase)
    .with("idle", whenIdleStyle)
    .with("done", whenDoneStyle)
    .with("trouble", whenTroubleStyle)
    .exhaustive();
  const renderPresetButton = ({ id, label }: FunctionBasicsMapping) => {
    const chooseThisPreset = () => mapping.choose(id);
    const presetButtonClassName = lab.toggle({ active: id === mapping.presetId && !mapping.isEdited, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const pickedTag =
    mapping.picked === null ? null : fillSlots(configuration.pickedTag, { x: nameOf(preset.domain, mapping.picked) });
  const runMill = () => setRun({ id: run.id + 1, signature });
  const outcomeLines = map(outcome, renderOutcomeLine);
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={mapping.clear} className={LAB_BUTTONS.outlined}>
          {configuration.clearLabel}
        </button>
      </LabelledRow>
      <RichLine className={prop.note()} text={preset.note} />

      <FunctionBasicsMill3D
        domain={preset.domain}
        codomain={preset.codomain}
        view={view}
        hint={configuration.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <div className={prop.row()}>
        <button {...FUNCTION_BASICS_MILL_3D_CARD_RUN_BUTTON} onClick={runMill}>
          {configuration.runLabel}
        </button>
      </div>

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={outcomeBox}>{outcomeLines}</div>
          <LabelledRow
            className={functionBasics.workCard()}
            label={configuration.chutesLabel}
            labelClassName={LAB_LOOKS.smallCapsLabel}
          >
            <FormulaBox tex={arrowsTex(mapping.arrows)} />
          </LabelledRow>
        </div>
        <FunctionBasicsVerdictPanel copy={verdict} mapping={preset} report={report} />
      </div>
    </LabCard>
  );
}
