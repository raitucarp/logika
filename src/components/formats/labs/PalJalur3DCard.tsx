"use client";

import React from "react";
import { Drum, Minus, Plus, RotateCcw } from "lucide-react";
import type { PalJalurConfig, PalNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { PalJalur3D } from "./PalJalur3D";
import { PalJalurReadout } from "./PalJalurReadout";
import { sitterAt } from "./pal-math";
import { usePalJalur } from "./use-pal-jalur";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { pal } from "./PairingAltLabs.styles";

const PAL_JALUR3_D_CARD_SEAT_SLIDER = { type: RANGE_TYPE, min: 1, className: pal.slider() } as const;

interface SeatControlsProps {
  readonly config: PalJalurConfig;
  readonly previousSeat: () => void;
  readonly state: ReturnType<typeof usePalJalur>["state"];
  readonly changeSeat: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly nextSeat: () => void;
  readonly jalur: ReturnType<typeof usePalJalur>;
}

/** Choose the seat to call. */
function SeatControls({ config, previousSeat, state, changeSeat, nextSeat, jalur }: SeatControlsProps) {
  return (
    <LabelledRow className={LAB_STACKS.regular} label={config.seatLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={pal.sliderRow()}>
        <StepButton icon={Minus} label={config.stepBackLabel} onClick={previousSeat} />
        <input
          {...PAL_JALUR3_D_CARD_SEAT_SLIDER}
          max={config.seats}
          value={state.seat}
          onChange={changeSeat}
          aria-label={config.seatLabel}
        />
        <StepButton icon={Plus} label={config.stepForwardLabel} onClick={nextSeat} />
      </div>
      <div className={pal.row()}>
        <span className={pal.value()}>{state.seat}</span>
        <LabAction icon={Drum} label={config.callLabel} onClick={jalur.call} className={LAB_BUTTONS.main} />
        <LabAction icon={RotateCcw} label={config.sitLabel} onClick={jalur.sitAll} />
      </div>
    </LabelledRow>
  );
}

/** Lab 3 · the jalur in 3D: Sari calls a seat and its rower stands; under j = 2ⁿ3ᵐ many seats stay empty. */
export function PalJalur3DCard({ config, names }: { readonly config: PalJalurConfig; readonly names: PalNames }) {
  const jalur = usePalJalur(config);
  const { state } = jalur;
  const sitter = state.called === null ? null : sitterAt(state.mode, state.called);
  const tag =
    state.called === null ? null : `${config.calledPrefix} ${state.called} · ${sitter ? `⟨${sitter.n}, ${sitter.m}⟩` : config.emptyTag}`;

  const showH = () => jalur.setMode("h");
  const showJ = () => jalur.setMode("j");
  const previousSeat = () => jalur.setSeat(state.seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => jalur.setSeat(Number(target.value));
  const nextSeat = () => jalur.setSeat(state.seat + 1);
  const hModeButtonClassName = lab.segmentItem({ active: state.mode === "h" });
  const jModeButtonClassName = lab.segmentItem({ active: state.mode === "j" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={pal.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showH} className={hModeButtonClassName}>
            <RichMathText text={config.hModeLabel} />
          </button>
          <button type={BUTTON_TYPE} onClick={showJ} className={jModeButtonClassName}>
            <RichMathText text={config.jModeLabel} />
          </button>
        </div>
      </div>

      <SeatControls config={config} previousSeat={previousSeat} state={state} changeSeat={changeSeat} nextSeat={nextSeat} jalur={jalur} />

      <PalJalur3D seats={config.seats} view={jalur.view} hint={config.stageHint} tag={tag} onPick={jalur.pick} />

      <PalJalurReadout config={config} names={names} mode={state.mode} called={state.called} />
    </LabCard>
  );
}
