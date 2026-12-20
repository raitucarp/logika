"use client";

import React, { useMemo, useState } from "react";
import { FastForward, RotateCcw, StepForward } from "lucide-react";
import { filter, find, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmDedupConfig, EnmNames } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnmDedupTable } from "./EnmDedupTable";
import { cleanAfter, dedupSteps, type DedupStep } from "./enm-dedup-math";
import { fillSlots } from "./enm-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enm } from "./EnumerationLabs.styles";

/** What the last step did, in words. */
const stepLine = ({ startNote, firstStep, newStep, repeatStep }: EnmDedupConfig, s: DedupStep | undefined) =>
  match(s)
    .with(undefined, () => startNote)
    .with({ kind: "new", j: 1 }, ({ x }) => fillSlots(firstStep, { x }))
    .with({ kind: "new" }, ({ i, x, j }) => fillSlots(newStep, { i, x, k: j - 1, k1: j }))
    .otherwise(({ i, x, j }) => fillSlots(repeatStep, { i, x, j }));

const ENM_DEDUP_CARD = {
  okVerdict: { className: enm.verdict({ ok: true }) },
  stepButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "disabled:opacity-40" }) },
} as const;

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
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: id === preset?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={enm.note()} text={preset.note} /> : null;
  const doNext = () => setDone((d) => d + 1);
  const doAll = () => setDone(steps.length);
  const restartSteps = () => setDone(0);
  const toggleShift = () => setShift((wasOn) => !wasOn);
  const shiftLabel = isShifted ? config.shiftOffLabel : config.shiftOnLabel;
  const tableHeads = {
    position: config.positionHead,
    shift: config.shiftHead,
    raw: `${fn}(n)`,
    cleanRow: isShifted ? `${g}(n + 1)` : `${g}(n)`,
  };
  const finishedVerdict = isFinished ? <RichLine className={ENM_DEDUP_CARD.okVerdict.className} text={verdict} /> : null;
  const shiftNote = isShifted ? <RichLine className={enm.note()} text={config.shiftNote} /> : null;
  const shiftButtonClassName = lab.toggle({ active: isShifted, outlined: true });
  const stepText = stepLine(config, steps[done - 1]);
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={enm.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={enm.row()}>
        <button {...ENM_DEDUP_CARD.stepButton} disabled={isFinished} onClick={doNext}>
          <StepForward className={LAB_LOOKS.leadingIcon} />
          {config.stepLabel}
        </button>
        <LabAction icon={FastForward} label={config.runLabel} onClick={doAll} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={restartSteps} />
        <button type={BUTTON_TYPE} onClick={toggleShift} className={shiftButtonClassName}>
          <RichMathText text={shiftLabel} />
        </button>
      </div>

      <div className={LAB_STACKS.closest}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          {config.rawLabel} · {config.cleanLabel}
        </span>
        <EnmDedupTable steps={steps} done={done} clean={clean} total={total} isShifted={isShifted} heads={tableHeads} />
      </div>

      <RichLine className={enm.stepNote()} text={stepText} />
      {finishedVerdict}
      {shiftNote}
    </LabCard>
  );
}
