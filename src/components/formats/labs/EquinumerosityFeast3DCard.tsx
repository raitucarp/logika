"use client";

import React from "react";
import { PiFastForwardBold, PiBowlFoodBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquinumerosityFeastConfiguration } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { EquinumerosityFeast3D } from "./EquinumerosityFeast3D";
import { useEquinumerosityFeast } from "./use-equinumerosity-feast";
import { numberText } from "./equinumerosity-math";
import { fill } from "./inverse-math-text";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { equinumerosity } from "./EquinumerosityLabs.styles";
import type { EquinumerosityFeastMode } from "@/data/schema/equinumerosity-lab-feast";

interface WhenEndlessInput {
  laid: number;
}

const whenUnfinishedTone = () => "gold" as const;
const whenEven = () => "ok" as const;
const otherwiseStatusTone = () => "warn" as const;

interface EquinumerosityFeast3DCardProps {
  readonly configuration: EquinumerosityFeastConfiguration;
}

/**
 * Lab 3 · the begibung in 3D: Inaq Sinah lays one plate by each diner and never counts. When the stack and the
 * circle run out together the two are "sama banyak"; a diner left without a plate, or plates left on the stack,
 * show they are not matched. The endless circle never runs out, and still every guest gets a plate.
 */
export function EquinumerosityFeast3DCard({ configuration }: EquinumerosityFeast3DCardProps) {
  const feast = useEquinumerosityFeast(configuration);
  const { state, mode, isEndless, specification, max } = feast;
  const isDone = !isEndless && state.laid >= max;
  const nameOf = (index: number) => specification.before[index] ?? "";
  const whenEndless = ({ laid }: WhenEndlessInput) =>
    fill(configuration.endlessLine, { n: numberText(laid - 1), m: numberText(feast.plateOf(laid - 1)) });
  const whenStillLaying = ({ laid }: WhenEndlessInput) => fill(configuration.layLine, { a: nameOf(laid - 1), k: laid });
  const whenDinersAbovePlates = () => fill(configuration.moreDinersLine, { a: nameOf(specification.plates) });
  const status = match({ laid: state.laid, isDone, isEndless })
    .with({ laid: 0 }, constant(configuration.idleLine))
    .with({ isEndless: true }, whenEndless)
    .with({ isDone: false }, whenStillLaying)
    .when(constant(specification.diners > specification.plates), whenDinersAbovePlates)
    .when(constant(specification.plates > specification.diners), constant(configuration.morePlatesLine))
    .otherwise(constant(configuration.matchLine));
  const picked = state.picked;
  const tag =
    picked === null
      ? null
      : fill(picked < state.laid ? configuration.pickedHas : configuration.pickedNone, {
          a: isEndless ? numberText(picked) : nameOf(picked),
          m: numberText(feast.plateOf(picked)),
        });
  const renderModeButton = ({ id, label }: EquinumerosityFeastMode) => {
    const pickThisMode = () => feast.pickMode(id);
    const modeButtonClassName = lab.toggle({ active: id === mode?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisMode} className={modeButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const modeButtons = map(configuration.modes, renderModeButton);
  const feastView = { laid: state.laid, picked };
  const isEven = specification.diners === specification.plates;
  const statusTone = match({ isDone, isEven })
    .with({ isDone: false }, whenUnfinishedTone)
    .with({ isEven: true }, whenEven)
    .otherwise(otherwiseStatusTone);
  const statusClassName = equinumerosity.step({ tone: statusTone });
  const verdictText = isEven ? configuration.verdictYes : configuration.verdictNo;
  const verdictLine = isDone ? (
    <RichLine className={equinumerosity.verdict({ ok: isEven })} text={verdictText} />
  ) : null;
  const endlessNote = isEndless ? (
    <RichLine className={equinumerosity.note()} text={configuration.endlessNote} />
  ) : null;
  const modeNoteText = mode?.note ?? "";
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={equinumerosity.row()}>{modeButtons}</div>
      <RichLine className={equinumerosity.note()} text={modeNoteText} />

      <div className={equinumerosity.row()}>
        <LabAction
          icon={PiBowlFoodBold}
          label={configuration.layNextLabel}
          onClick={feast.layNext}
          disabled={state.laid >= max}
          className={lab.toggle({ active: state.laid < max })}
        />
        <LabAction
          icon={PiFastForwardBold}
          label={configuration.layAllLabel}
          onClick={feast.layAll}
          disabled={state.laid >= max}
        />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={feast.reset} />
      </div>

      <EquinumerosityFeast3D
        specification={specification}
        view={feastView}
        hint={configuration.stageHint}
        tag={tag}
        onPick={feast.pick}
      />

      <div className={equinumerosity.panel()}>
        <RichLine className={statusClassName} text={status} />
        {verdictLine}
        {endlessNote}
      </div>
    </LabCard>
  );
}
