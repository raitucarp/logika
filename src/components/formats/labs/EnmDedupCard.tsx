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
const stepLine = (config: EnmDedupConfig, s: DedupStep | undefined) =>
  match(s)
    .with(undefined, () => config.startNote)
    .with({ kind: "new", j: 1 }, ({ x }) => fillSlots(config.firstStep, { x }))
    .with({ kind: "new" }, ({ i, x, j }) => fillSlots(config.newStep, { i, x, k: j - 1, k1: j }))
    .otherwise(({ i, x, j }) => fillSlots(config.repeatStep, { i, x, j }));

/** Lab 2 · removing repetitions: walk the redundant list, keep each door the first time it is called, and get a bijection. */
export function EnmDedupCard({ config, names }: { config: EnmDedupConfig; names: EnmNames }) {
  const [presetId, setPresetId] = useState(config.presets[0]?.id ?? "");
  const [done, setDone] = useState(0);
  const [shift, setShift] = useState(false);

  const preset = find(config.presets, { id: presetId }) ?? config.presets[0];
  const steps = useMemo(() => dedupSteps(preset?.values ?? []), [preset]);
  const clean = cleanAfter(steps, done);
  const total = size(filter(steps, { kind: "new" }));
  const finished = done >= steps.length;
  const verdict = preset?.tail === "cycle" ? fillSlots(config.finiteVerdict, { n: total }) : config.infiniteVerdict;
  const { fn, clean: g } = names;

  const choose = (id: string) => {
    setPresetId(id);
    setDone(0);
  };

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={enm.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {map(config.presets, (p) => (
          <button key={p.id} type="button" onClick={() => choose(p.id)} className={lab.toggle({ active: p.id === preset?.id })}>
            <RichMathText text={p.label} />
          </button>
        ))}
      </div>
      {preset && <p className={enm.note()}><RichMathText text={preset.note} /></p>}

      <div className={enm.row()}>
        <button type="button" disabled={finished} onClick={() => setDone((d) => d + 1)} className={lab.toggle({ outlined: true, className: "disabled:opacity-40" })}>
          <StepForward className="mr-1 inline h-3.5 w-3.5" />{config.stepLabel}
        </button>
        <button type="button" onClick={() => setDone(steps.length)} className={lab.toggle({ outlined: true })}>
          <FastForward className="mr-1 inline h-3.5 w-3.5" />{config.runLabel}
        </button>
        <button type="button" onClick={() => setDone(0)} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{config.resetLabel}
        </button>
        <button type="button" onClick={() => setShift((v) => !v)} className={lab.toggle({ active: shift, outlined: true })}>
          <RichMathText text={shift ? config.shiftOffLabel : config.shiftOnLabel} />
        </button>
      </div>

      <div className="space-y-1">
        <span className={lab.label({ size: "xs", caps: true })}>{config.rawLabel} · {config.cleanLabel}</span>
        <EnmDedupTable
          steps={steps}
          done={done}
          clean={clean}
          total={total}
          shift={shift}
          heads={{ position: config.positionHead, shift: config.shiftHead, raw: `${fn}(n)`, cleanRow: shift ? `${g}(n + 1)` : `${g}(n)` }}
        />
      </div>

      <p className={enm.stepNote()}><RichMathText text={stepLine(config, steps[done - 1])} /></p>
      {finished && <p className={enm.verdict({ ok: true })}><RichMathText text={verdict} /></p>}
      {shift && <p className={enm.note()}><RichMathText text={config.shiftNote} /></p>}
    </section>
  );
}
