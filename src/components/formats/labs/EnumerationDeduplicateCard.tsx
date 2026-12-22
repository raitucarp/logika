"use client";

import React, { useMemo, useState } from "react";
import { PiFastForwardBold, PiArrowCounterClockwiseBold, PiSkipForwardBold } from "react-icons/pi";
import { constant, filter, find, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationDeduplicateConfiguration, EnumerationNames } from "@/data/schema/enumeration-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EnumerationDeduplicateTable } from "./EnumerationDeduplicateTable";
import { cleanAfter, deduplicateSteps, type DeduplicateStep } from "./enumeration-deduplicate-math";
import { fillSlots } from "./enumeration-math";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { enumeration } from "./EnumerationLabs.styles";
import type { EnumerationDeduplicatePreset } from "@/data/schema/enumeration-lab-deduplicate";

interface WhenNewAndCleanPositionOneInput {
  x: number;
}

interface WhenNewInput {
  sourcePosition: number;
  x: number;
  cleanPosition: number;
}

/** What the last step did, in words. */
const stepLine = (
  { startNote, firstStep, newStep, repeatStep }: EnumerationDeduplicateConfiguration,
  step: DeduplicateStep | undefined
) => {
  const whenNewAndCleanPositionOne = ({ x }: WhenNewAndCleanPositionOneInput) => fillSlots(firstStep, { x });
  const whenNew = ({ sourcePosition, x, cleanPosition }: WhenNewInput) =>
    fillSlots(newStep, { i: sourcePosition, x, k: cleanPosition - 1, k1: cleanPosition });
  const otherwiseRepeated = ({ sourcePosition, x, cleanPosition }: DeduplicateStep) =>
    fillSlots(repeatStep, { i: sourcePosition, x, j: cleanPosition });
  return match(step)
    .with(undefined, constant(startNote))
    .with({ kind: "new", cleanPosition: 1 }, whenNewAndCleanPositionOne)
    .with({ kind: "new" }, whenNew)
    .otherwise(otherwiseRepeated);
};

const ENUMERATION_DEDUPLICATE_CARD = {
  okVerdict: { className: enumeration.verdict({ ok: true }) },
  stepButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "disabled:opacity-40" }) },
} as const;

const increaseDone = (current: number) => current + 1;
const toggleShiftForToggleShift = (wasOn: boolean) => !wasOn;

interface EnumerationDeduplicateCardProps {
  readonly configuration: EnumerationDeduplicateConfiguration;
  readonly names: EnumerationNames;
}

/** Lab 2 · removing repetitions: walk the redundant list, keep each door the first time it is called, and get a bijection. */
export function EnumerationDeduplicateCard({ configuration, names }: EnumerationDeduplicateCardProps) {
  const [presetId, setPresetId] = useState(configuration.presets[0]?.id ?? "");
  const [done, setDone] = useState(0);
  const [isShifted, setShift] = useState(false);

  const preset = find(configuration.presets, { id: presetId }) ?? configuration.presets[0];
  const steps = useMemo(() => deduplicateSteps(preset?.values ?? []), [preset]);
  const clean = cleanAfter(steps, done);
  const total = size(filter(steps, { kind: "new" }));
  const isFinished = done >= steps.length;
  const verdict =
    preset?.tail === "cycle" ? fillSlots(configuration.finiteVerdict, { n: total }) : configuration.infiniteVerdict;
  const { enumeration: otherEnumeration, clean: cleanName } = names;

  const choose = (id: string) => {
    setPresetId(id);
    setDone(0);
  };
  const renderPresetButton = ({ id, label }: EnumerationDeduplicatePreset) => {
    const choosePreset = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: id === preset?.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={enumeration.note()} text={preset.note} /> : null;
  const doNext = () => setDone(increaseDone);
  const doAll = () => setDone(steps.length);
  const restartSteps = () => setDone(0);
  const toggleShift = () => setShift(toggleShiftForToggleShift);
  const shiftLabel = isShifted ? configuration.shiftOffLabel : configuration.shiftOnLabel;
  const tableHeads = {
    position: configuration.positionHead,
    shift: configuration.shiftHead,
    raw: `${otherEnumeration}(n)`,
    cleanRow: isShifted ? `${cleanName}(n + 1)` : `${cleanName}(n)`,
  };
  const finishedVerdict = isFinished ? (
    <RichLine className={ENUMERATION_DEDUPLICATE_CARD.okVerdict.className} text={verdict} />
  ) : null;
  const shiftNote = isShifted ? <RichLine className={enumeration.note()} text={configuration.shiftNote} /> : null;
  const shiftButtonClassName = lab.toggle({ active: isShifted, outlined: true });
  const stepText = stepLine(configuration, steps[done - 1]);
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <LabelledRow className={enumeration.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={enumeration.row()}>
        <button {...ENUMERATION_DEDUPLICATE_CARD.stepButton} disabled={isFinished} onClick={doNext}>
          <PiSkipForwardBold className={LAB_LOOKS.leadingIcon} />
          {configuration.stepLabel}
        </button>
        <LabAction icon={PiFastForwardBold} label={configuration.runLabel} onClick={doAll} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={restartSteps} />
        <button type={BUTTON_TYPE} onClick={toggleShift} className={shiftButtonClassName}>
          <RichMathText text={shiftLabel} />
        </button>
      </div>

      <div className={LAB_STACKS.closest}>
        <span className={LAB_LOOKS.smallCapsLabel}>
          {configuration.rawLabel} · {configuration.cleanLabel}
        </span>
        <EnumerationDeduplicateTable
          steps={steps}
          done={done}
          clean={clean}
          total={total}
          isShifted={isShifted}
          heads={tableHeads}
        />
      </div>

      <RichLine className={enumeration.stepNote()} text={stepText} />
      {finishedVerdict}
      {shiftNote}
    </LabCard>
  );
}
