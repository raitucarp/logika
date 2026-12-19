"use client";

import React, { useMemo, useState } from "react";
import { filter, map, split } from "lodash-es";
import { match } from "ts-pattern";
import type { FnbMillConfig, FnbVerdictCopy } from "@/data/schema/function-basics-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FnbMill3D } from "./FnbMill3D";
import { FnbVerdictPanel } from "./FnbVerdictPanel";
import { arrowsTex, fillSlots, nameOf, namesOf } from "./fnb-function-math";
import { useFnbMapping } from "./use-fnb-mapping";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnb } from "./FunctionBasicsLabs.styles";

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
      ...map(filter(report.args, { status: "many" }), ({ id, values }) => fillSlots(config.jamNote, { x: nameOf(preset.domain, id), values: namesOf(preset.codomain, values) })),
      ...map(report.missing, (id) => fillSlots(config.strandedNote, { x: nameOf(preset.domain, id) })),
    ])
    .exhaustive();
  const outcomeBox = match(phase).with("idle", () => prop.note()).with("done", () => prop.success()).with("trouble", () => prop.warn()).exhaustive();

  const presetButtons = map(config.presets, ({ id, label }) => {
    const chooseThisPreset = () => m.choose(id);
    return (
      <button key={id} type="button" onClick={chooseThisPreset} className={lab.toggle({ active: id === m.presetId && !m.isEdited, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const pickedTag = m.picked === null ? null : fillSlots(config.pickedTag, { x: nameOf(preset.domain, m.picked) });
  const runMill = () => setRun({ id: run.id + 1, sig });
  const outcomeLines = map(outcome, (line) => <p key={line}><RichMathText text={line} /></p>);
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={m.clear} className={lab.toggle({ shape: "pill", outlined: true })}>{config.clearLabel}</button>
      </div>
      <p className={prop.note()}><RichMathText text={preset.note} /></p>

      <FnbMill3D
        domain={preset.domain}
        codomain={preset.codomain}
        view={view}
        hint={config.stageHint}
        tag={pickedTag}
        onPick={pick}
      />

      <div className={prop.row()}>
        <button type="button" onClick={runMill} className={lab.toggle({ active: true, shape: "block" })}>
          {config.runLabel}
        </button>
      </div>

      <div className={prop.layout()}>
        <div className={prop.panel()}>
          <div className={outcomeBox}>
            {outcomeLines}
          </div>
          <div className={fnb.workCard()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.chutesLabel}</span>
            <div><MathTex tex={arrowsTex(m.arrows)} /></div>
          </div>
        </div>
        <FnbVerdictPanel copy={verdict} mapping={preset} report={report} />
      </div>
    </section>
  );
}
