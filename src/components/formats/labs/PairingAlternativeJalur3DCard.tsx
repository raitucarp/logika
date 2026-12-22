"use client";

import React from "react";
import { GiDrum } from "react-icons/gi";
import { PiMinusBold, PiPlusBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import type { PairingAlternativeJalurConfiguration, PairingAlternativeNames } from "@/data/schema/pairing-alt-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { PairingAlternativeJalur3D } from "./PairingAlternativeJalur3D";
import { PairingAlternativeJalurReadout } from "./PairingAlternativeJalurReadout";
import { sitterAt } from "./pairing-alternative-math";
import { usePairingAlternativeJalur } from "./use-pairing-alternative-jalur";
import { LabCard } from "./LabCard";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairingAlternative } from "./PairingAltLabs.styles";

const PAIRING_ALTERNATIVE_JALUR_3D_CARD_SEAT_SLIDER = {
  type: RANGE_TYPE,
  min: 1,
  className: pairingAlternative.slider(),
} as const;

interface SeatControlsProps {
  readonly configuration: PairingAlternativeJalurConfiguration;
  readonly previousSeat: () => void;
  readonly state: ReturnType<typeof usePairingAlternativeJalur>["state"];
  readonly changeSeat: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly nextSeat: () => void;
  readonly jalur: ReturnType<typeof usePairingAlternativeJalur>;
}

/** Choose the seat to call. */
function SeatControls({ configuration, previousSeat, state, changeSeat, nextSeat, jalur }: SeatControlsProps) {
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.seatLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <div className={pairingAlternative.sliderRow()}>
        <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={previousSeat} />
        <input
          {...PAIRING_ALTERNATIVE_JALUR_3D_CARD_SEAT_SLIDER}
          max={configuration.seats}
          value={state.seat}
          onChange={changeSeat}
          aria-label={configuration.seatLabel}
        />
        <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={nextSeat} />
      </div>
      <div className={pairingAlternative.row()}>
        <span className={pairingAlternative.value()}>{state.seat}</span>
        <LabAction icon={GiDrum} label={configuration.callLabel} onClick={jalur.call} className={LAB_BUTTONS.main} />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.sitLabel} onClick={jalur.sitAll} />
      </div>
    </LabelledRow>
  );
}

interface PairingAlternativeJalur3DCardProps {
  readonly configuration: PairingAlternativeJalurConfiguration;
  readonly names: PairingAlternativeNames;
}

/** Lab 3 · the jalur in 3D: Sari calls a seat and its rower stands; under j = 2ⁿ3ᵐ many seats stay empty. */
export function PairingAlternativeJalur3DCard({ configuration, names }: PairingAlternativeJalur3DCardProps) {
  const jalur = usePairingAlternativeJalur(configuration);
  const { state } = jalur;
  const sitter = state.called === null ? null : sitterAt(state.mode, state.called);
  const tag =
    state.called === null
      ? null
      : `${configuration.calledPrefix} ${state.called} · ${sitter ? `⟨${sitter.first}, ${sitter.second}⟩` : configuration.emptyTag}`;

  const showHeight = () => jalur.setMode("h");
  const showPrimeMode = () => jalur.setMode("j");
  const previousSeat = () => jalur.setSeat(state.seat - 1);
  const changeSeat = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    jalur.setSeat(Number(target.value));
  const nextSeat = () => jalur.setSeat(state.seat + 1);
  const heightModeButtonClassName = lab.segmentItem({ active: state.mode === "h" });
  const primeModeButtonClassName = lab.segmentItem({ active: state.mode === "j" });
  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={pairingAlternative.row()}>
        <div className={lab.segment()}>
          <button type={BUTTON_TYPE} onClick={showHeight} className={heightModeButtonClassName}>
            <RichMathText text={configuration.fullModeLabel} />
          </button>
          <button type={BUTTON_TYPE} onClick={showPrimeMode} className={primeModeButtonClassName}>
            <RichMathText text={configuration.gappyModeLabel} />
          </button>
        </div>
      </div>

      <SeatControls
        configuration={configuration}
        previousSeat={previousSeat}
        state={state}
        changeSeat={changeSeat}
        nextSeat={nextSeat}
        jalur={jalur}
      />

      <PairingAlternativeJalur3D
        seats={configuration.seats}
        view={jalur.view}
        hint={configuration.stageHint}
        tag={tag}
        onPick={jalur.pick}
      />

      <PairingAlternativeJalurReadout
        configuration={configuration}
        names={names}
        mode={state.mode}
        called={state.called}
      />
    </LabCard>
  );
}
