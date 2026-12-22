import React from "react";
import {
  PiSquaresFourBold,
  PiDoorOpenBold,
  PiEyeBold,
  PiEyeSlashBold,
  PiMinusBold,
  PiPlusBold,
  PiArrowCounterClockwiseBold,
} from "react-icons/pi";
import { map, range } from "lodash-es";
import type { PairingCabinetConfiguration } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { StepButton } from "./StepButton";
import { usePairingCabinet } from "./use-pairing-cabinet";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairing } from "./PairingLabs.styles";

const PAIRING_CABINET_3D_CARD_CODE_SLIDER = { type: RANGE_TYPE, min: 0, className: pairing.slider() } as const;

interface CodeControlsProps {
  readonly state: ReturnType<typeof usePairingCabinet>["state"];
  readonly configuration: PairingCabinetConfiguration;
  readonly cab: ReturnType<typeof usePairingCabinet>;
  readonly previousCode: () => void;
  readonly changeCode: ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => void;
  readonly nextCode: () => void;
}

/** Choose a code, open its drawer, and add a third number. */
export function CodeControls({ state, configuration, cab, previousCode, changeCode, nextCode }: CodeControlsProps) {
  const showAllIcon = state.shouldShowAll ? (
    <PiEyeSlashBold className={LAB_LOOKS.leadingIcon} />
  ) : (
    <PiEyeBold className={LAB_LOOKS.leadingIcon} />
  );
  const showAllLabel = state.shouldShowAll ? configuration.hideAllLabel : configuration.showAllLabel;
  const tripleLabel = state.isTriple ? configuration.tripleOffLabel : configuration.tripleOnLabel;
  const renderCompartmentButton = (compartmentIndex: number) => {
    const chooseCompartment = () => cab.setCompartment(compartmentIndex);
    const compartmentButtonClassName = lab.memberToggle({
      active: state.compartment === compartmentIndex,
      fill: "secondary",
      shape: "letter",
    });
    return (
      <button
        key={compartmentIndex}
        type={BUTTON_TYPE}
        onClick={chooseCompartment}
        className={compartmentButtonClassName}
      >
        {compartmentIndex}
      </button>
    );
  };
  const compartmentButtons = map(range(configuration.compartments), renderCompartmentButton);
  const compartmentRow = state.isTriple ? (
    <>
      <span className={lab.label()}>
        <RichMathText text={configuration.compartmentLabel} />
      </span>
      {compartmentButtons}
    </>
  ) : null;
  const allButtonClassName = lab.toggle({ active: state.shouldShowAll, outlined: true });
  const tripleButtonClassName = lab.toggle({ active: state.isTriple, outlined: true });
  return (
    <LabelledRow
      className={LAB_STACKS.regular}
      label={configuration.codeLabel}
      labelClassName={LAB_LOOKS.smallCapsLabel}
    >
      <div className={pairing.sliderRow()}>
        <StepButton icon={PiMinusBold} label={configuration.stepBackLabel} onClick={previousCode} />
        <input
          {...PAIRING_CABINET_3D_CARD_CODE_SLIDER}
          max={configuration.maxCode}
          value={state.code}
          onChange={changeCode}
          aria-label={configuration.codeLabel}
        />
        <StepButton icon={PiPlusBold} label={configuration.stepForwardLabel} onClick={nextCode} />
      </div>
      <div className={pairing.row()}>
        <span className={pairing.value()}>{state.code}</span>
        <LabAction
          icon={PiDoorOpenBold}
          label={configuration.openLabel}
          onClick={cab.openCode}
          className={LAB_BUTTONS.main}
        />
        <button type={BUTTON_TYPE} onClick={cab.toggleAll} className={allButtonClassName}>
          {showAllIcon}
          {showAllLabel}
        </button>
        <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.closeAllLabel} onClick={cab.closeAll} />
      </div>
      <div className={pairing.row()}>
        <button type={BUTTON_TYPE} onClick={cab.toggleTriple} className={tripleButtonClassName}>
          <PiSquaresFourBold className={LAB_LOOKS.leadingIcon} />
          <RichMathText text={tripleLabel} />
        </button>
        {compartmentRow}
      </div>
    </LabelledRow>
  );
}
