"use client";

import React, { useMemo, useState } from "react";
import { filter, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbMillConfig, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FnbMill3D } from "./FnbMill3D";
import { FnbVerdictPanel } from "./FnbVerdictPanel";
import { arrowsTex, fillSlots, nameOf, namesOf } from "./fnb-function-math";
import { useFnbMapping } from "./use-fnb-mapping";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

const FNB_MILL3_D_CARD_RUN_BUTTON = { type: BUTTON_TYPE, className: lab.toggle({ active: true, shape: "block" }) } as const;

/** Lab 3: the kincir mill in 3D. Lay chutes from sacks to bakul, then let the sacks roll: a split sack jams the wheel. */
export function FnbMill3DCard({ config, verdict }: { readonly config: FnbMillConfig; readonly verdict: FnbVerdictCopy }) {
  const m = useFnbMapping(config.presets);
  const [run, setRun] = useState({ id: 0, sig: "" });
  const sig = arrowsTex(m.arrows) + m.presetId;
  const runId = run.sig === sig ? run.id : 0;
  const view = useMemo(() => ({ arrows: m.arrows, runId, picked: m.picked }), [m.arrows, runId, m.picked]);
  if (!m.preset) return null;
  const { preset, report } = m;

  const pick = (key: string) => {
    const [kind, id] = split(key, ":");
    if (kind === "d") m.pickArgument(id);
    else m.pickValue(id);
  };

  const phase = match({ hasRun: runId > 0, isOk: report.isFunction })
    .with({ hasRun: false }, () => "idle" as const)
    .with({ isOk: true }, () => "done" as const)
    .otherwise(() => "trouble" as const);
  const outcome = match(phase)
    .with("idle", () => [config.idleNote])
    .with("done", () => [config.doneNote])
    .with("trouble", () => [
      ...map(filter(report.args, { status: "many" }), ({ id, values }) =>
        fillSlots(config.jamNote, { x: nameOf(preset.domain, id), values: namesOf(preset.codomain, values) }),
      ),
      ...map(report.missing, (id) => fillSlots(config.strandedNote, { x: nameOf(preset.domain, id) })),
    ])
    .exhaustive();
  const outcomeBox = match(phase)
    .with("idle", () => prop.note())
    .with("done", () => prop.success())
    .with("trouble", () => prop.warn())
    .exhaustive();

  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => m.choose(id);
    const presetButtonClassName = lab.toggle({ active: id === m.presetId && !m.isEdited, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const pickedTag = m.picked === null ? null : fillSlots(config.pickedTag, { x: nameOf(preset.domain, m.picked) });
  const runMill = () => setRun({ id: run.id + 1, sig });
  const outcomeLines = map(outcome, (line) => <RichLine key={line} text={line} />);
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={m.clear} className={LAB_BUTTONS.outlined}>
          {config.clearLabel}
        </button>
      </LabelledRow>
      <RichLine className={prop.note()} text={preset.note} />

      <FnbMill3D domain={preset.domain} codomain={preset.codomain} view={view} hint={config.stageHint} tag={pickedTag} onPick={pick} />

      <div className={prop.row()}>
        <button {...FNB_MILL3_D_CARD_RUN_BUTTON} onClick={runMill}>
          {config.runLabel}
        </button>
      </div>

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={outcomeBox}>{outcomeLines}</div>
          <LabelledRow className={fnb.workCard()} label={config.chutesLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
            <FormulaBox tex={arrowsTex(m.arrows)} />
          </LabelledRow>
        </div>
        <FnbVerdictPanel copy={verdict} mapping={preset} report={report} />
      </div>
    </LabCard>
  );
}
