"use client";

import React, { useMemo, useState } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { filter, find, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmDedupConfig, EnmNames } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EnmDedupTable } from "./EnmDedupTable";
import { cleanAfter, dedupSteps, type DedupStep } from "./enm-dedup-math";
import { fillSlots } from "./enm-math";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

/** What the last step did, in words. */
const stepLine = ({ startNote, firstStep, newStep, repeatStep }: EnmDedupConfig, s: DedupStep | undefined) =>
  match(s)
    .with(undefined, () => startNote)
    .with({ kind: "new", j: 1 }, ({ x }) => fillSlots(firstStep, { x }))
    .with({ kind: "new" }, ({ i, x, j }) => fillSlots(newStep, { i, x, k: j - 1, k1: j }))
    .otherwise(({ i, x, j }) => fillSlots(repeatStep, { i, x, j }));

/** Lab 2 · removing repetitions: walk the redundant list, keep each door the first time it is called, and get a bijection. */
export function EnmDedupCard({ config, names }: { readonly config: EnmDedupConfig; readonly names: EnmNames }) {
  const [presetId, setPresetId] = useState(config.presets[0]?.id ?? "");
  const [done, setDone] = useState(0);
  const [isShifted, setShift] = useState(false);

  const preset = find(config.presets, { id: presetId }) ?? config.presets[0];
  const steps = useMemo(() => dedupSteps(preset?.values ?? []), [preset]);
  const clean = cleanAfter(steps, done);
  const total = size(filter(steps, { kind: "new" }));
  const isFinished = done >= steps.length;
  const verdict = preset?.tail === "cycle" ? fillSlots(config.finiteVerdict, { n: total }) : config.infiniteVerdict;
  const { fn, clean: g } = names;

  const choose = (id: string) => {
    setPresetId(id);
    setDone(0);
  };

  const presetButtons = map(config.presets, ({ id, label }) => {
    const choosePreset = () => choose(id);
    return (
      <button key={id} type="button" onClick={choosePreset} className={lab.toggle({ active: id === preset?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = preset ? <p className={enm.note()}><RichMathText text={preset.note} /></p> : null;
  const doNext = () => setDone((d) => d + 1);
  const doAll = () => setDone(steps.length);
  const restartSteps = () => setDone(0);
  const toggleShift = () => setShift((wasOn) => !wasOn);
  const shiftLabel = isShifted ? config.shiftOffLabel : config.shiftOnLabel;
  const tableHeads = { position: config.positionHead, shift: config.shiftHead, raw: `${fn}(n)`, cleanRow: isShifted ? `${g}(n + 1)` : `${g}(n)` };
  const finishedVerdict = isFinished ? <p className={enm.verdict({ ok: true })}><RichMathText text={verdict} /></p> : null;
  const shiftNote = isShifted ? <p className={enm.note()}><RichMathText text={config.shiftNote} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={enm.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
      </div>
      {presetNote}

      <div className={enm.row()}>
        <button type="button" disabled={isFinished} onClick={doNext} className={lab.toggle({ outlined: true, className: "disabled:opacity-40" })}>
          <StepForward className="mr-1 inline h-3.5 w-3.5" />{config.stepLabel}
        </button>
        <button type="button" onClick={doAll} className={lab.toggle({ outlined: true })}>
          <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.runLabel}
        </button>
        <button type="button" onClick={restartSteps} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
        <button type="button" onClick={toggleShift} className={lab.toggle({ active: isShifted, outlined: true })}>
          <RichMathText text={shiftLabel} />
        </button>
      </div>

      <div className="space-y-1">
        <span className={lab.label({ size: "xs", caps: true })}>{config.rawLabel} · {config.cleanLabel}</span>
        <EnmDedupTable
          steps={steps}
          done={done}
          clean={clean}
          total={total}
          isShifted={isShifted}
          heads={tableHeads}
        />
      </div>

      <p className={enm.stepNote()}><RichMathText text={stepLine(config, steps[done - 1])} /></p>
      {finishedVerdict}
      {shiftNote}
    </section>
  );
}
