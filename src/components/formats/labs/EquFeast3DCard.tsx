"use client";

import React from "react";
import { FastForward, HandPlatter, RotateCcw } from "lucide-react";
import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquFeastConfig } from "@/data/schema/equinumerosity-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { EquFeast3D } from "./EquFeast3D";
import { useEquFeast } from "./use-equ-feast";
import { numText } from "./equ-math";
import { fill } from "./inv-math";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { equ } from "./EquinumerosityLabs.styles";

/**
 * Lab 3 · the begibung in 3D: Inaq Sinah lays one plate by each diner and never counts. When the stack and the
 * circle run out together the two are "sama banyak"; a diner left without a plate, or plates left on the stack,
 * show they are not matched. The endless circle never runs out, and still every guest gets a plate.
 */
export function EquFeast3DCard({ config }: { readonly config: EquFeastConfig }) {
  const feast = useEquFeast(config);
  const { state, mode, isEndless, spec, max } = feast;
  const isDone = !isEndless && state.laid >= max;
  const nameOf = (i: number) => spec.before[i] ?? "";
  const status = match({ laid: state.laid, isDone, isEndless })
    .with({ laid: 0 }, () => config.idleLine)
    .with({ isEndless: true }, ({ laid }) => fill(config.endlessLine, { n: numText(laid - 1), m: numText(feast.plateOf(laid - 1)) }))
    .with({ isDone: false }, ({ laid }) => fill(config.layLine, { a: nameOf(laid - 1), k: laid }))
    .when(
      () => spec.diners > spec.plates,
      () => fill(config.moreDinersLine, { a: nameOf(spec.plates) }),
    )
    .when(
      () => spec.plates > spec.diners,
      () => config.morePlatesLine,
    )
    .otherwise(() => config.matchLine);
  const picked = state.picked;
  const tag =
    picked === null
      ? null
      : fill(picked < state.laid ? config.pickedHas : config.pickedNone, {
          a: isEndless ? numText(picked) : nameOf(picked),
          m: numText(feast.plateOf(picked)),
        });

  const modeButtons = map(config.modes, ({ id, label }) => {
    const pickThisMode = () => feast.pickMode(id);
    const modeButtonClassName = lab.toggle({ active: id === mode?.id, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisMode} className={modeButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  });
  const feastView = { laid: state.laid, picked };
  const isEven = spec.diners === spec.plates;
  const statusTone = match({ isDone, isEven })
    .with({ isDone: false }, () => "gold" as const)
    .with({ isEven: true }, () => "ok" as const)
    .otherwise(() => "warn" as const);
  const statusClassName = equ.step({ tone: statusTone });
  const verdictText = isEven ? config.verdictYes : config.verdictNo;
  const verdictLine = isDone ? <RichLine className={equ.verdict({ ok: isEven })} text={verdictText} /> : null;
  const endlessNote = isEndless ? <RichLine className={equ.note()} text={config.endlessNote} /> : null;
  const modeNoteText = mode?.note ?? "";
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={equ.row()}>{modeButtons}</div>
      <RichLine className={equ.note()} text={modeNoteText} />

      <div className={equ.row()}>
        <LabAction
          icon={HandPlatter}
          label={config.layNextLabel}
          onClick={feast.layNext}
          disabled={state.laid >= max}
          className={lab.toggle({ active: state.laid < max })}
        />
        <LabAction icon={FastForward} label={config.layAllLabel} onClick={feast.layAll} disabled={state.laid >= max} />
        <LabAction icon={RotateCcw} label={config.resetLabel} onClick={feast.reset} />
      </div>

      <EquFeast3D spec={spec} view={feastView} hint={config.stageHint} tag={tag} onPick={feast.pick} />

      <div className={equ.panel()}>
        <RichLine className={statusClassName} text={status} />
        {verdictLine}
        {endlessNote}
      </div>
    </LabCard>
  );
}
