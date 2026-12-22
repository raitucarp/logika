"use client";

import { PiFastForwardBold, PiHashBold, PiMinusBold, PiPlusBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairingAlternative } from "./PairingAltLabs.styles";
import type { SeatControlsProps } from "./pairing-alternative-bench-card-types";

const PAIRING_ALTERNATIVE_BENCH_CARD_COUNT_SLIDER = {
  type: RANGE_TYPE,
  min: 0,
  className: pairingAlternative.slider(),
} as const;

/** Seat people one by one, or a whole clan at once. */
export function SeatControls({
  bench,
  configuration,
  countLess,
  total,
  count,
  changeCount,
  countMore,
  resetCount,
}: SeatControlsProps) {
  const codeModeLabel = bench.isCodeMode ? configuration.seatModeLabel : configuration.codeModeLabel;
  const codeButtonClassName = lab.toggle({ active: bench.isCodeMode, outlined: true });
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.countLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <div className={pairingAlternative.sliderRow()}>
        <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={countLess} />
        <input
          {...PAIRING_ALTERNATIVE_BENCH_CARD_COUNT_SLIDER}
          max={total}
          value={count}
          onChange={changeCount}
          aria-label={configuration.countLabel}
        />
        <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={countMore} />
      </div>
      <div className={pairingAlternative.row()}>
        <span className={pairingAlternative.value()}>{count}</span>
        <LabAction
          icon={PiFastForwardBold}
          label={configuration.clanLabel}
          onClick={bench.nextClan}
          disabled={count >= total}
          className={LAB_BUTTONS.main}
        />
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={resetCount} />
        <LabAction icon={PiHashBold} label={codeModeLabel} onClick={bench.toggleCode} className={codeButtonClassName} />
      </div>
    </LabelledRow>
  );
}
