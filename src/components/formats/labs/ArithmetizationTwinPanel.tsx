"use client";

import React from "react";
import { PiRepeatBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { ArithmetizationTex, ArithmetizationTwinConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { ZigStepper } from "./ZigStepper";
import type { ArithmetizationTwinState } from "./use-arithmetization-twin";
import { ArithmetizationIlirBody } from "./ArithmetizationIlirBody";
import { ArithmetizationBonBody } from "./ArithmetizationBonBody";
import { LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { arithmetization } from "./ArithmeticReflectionsLabs.styles";
import type {
  ArithmetizationOperationWords,
  ArithmetizationRivalWords,
} from "@/data/schema/arithmetic-reflections-lab-twin";

interface ArithmetizationTwinPanelProps {
  readonly configuration: ArithmetizationTwinConfiguration;
  readonly tex: ArithmetizationTex;
  readonly state: ArithmetizationTwinState;
}

/**
 * The twin workbench's controls: x and y, the operation, a button that moves Ulu's representatives along their
 * classes, and the rival set against Tukang Ulu: Tukang Ilir (mirrored pairs) or Mang Dullah's bon book.
 */
export function ArithmetizationTwinPanel({ configuration, tex, state }: ArithmetizationTwinPanelProps) {
  const renderOperationButton = ({ id, label }: ArithmetizationOperationWords) => {
    const chooseOperation = () => state.setOperation(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseOperation}
        className={lab.toggle({ active: id === state.operation })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const operationButtons = map(configuration.operations, renderOperationButton);
  const renderRivalButton = ({ id, label }: ArithmetizationRivalWords) => {
    const chooseRival = () => state.setRival(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseRival}
        className={lab.segmentItem({ active: id === state.rival })}
      >
        {label}
      </button>
    );
  };
  const rivalButtons = map(configuration.rivals, renderRivalButton);
  const shiftNote =
    state.shift > 0 ? (
      <RichLine className={arithmetization.stepHead()} text={fill(configuration.shiftNote, { k: state.shift })} />
    ) : null;
  const rivalBody =
    state.rival === "ilir" ? (
      <ArithmetizationIlirBody configuration={configuration} tex={tex} state={state} />
    ) : (
      <ArithmetizationBonBody configuration={configuration} tex={tex} state={state} />
    );
  return (
    <div className={LAB_STACKS.widest}>
      <div className={arithmetization.row()}>
        <ZigStepper
          label={configuration.xLabel}
          value={state.x}
          min={-configuration.max}
          max={configuration.max}
          onChange={state.setX}
        />
        <ZigStepper
          label={configuration.yLabel}
          value={state.y}
          min={-configuration.max}
          max={configuration.max}
          onChange={state.setY}
        />
        <LabAction icon={PiRepeatBold} label={configuration.shiftLabel} onClick={state.nextShift} />
      </div>
      <div className={arithmetization.row()}>{operationButtons}</div>
      <LabelledRow
        className={LAB_STACKS.close}
        label={configuration.rivalLabel}
        labelClassName={arithmetization.stepHead()}
      >
        <div className={LAB_LOOKS.wrappingSegment}>{rivalButtons}</div>
      </LabelledRow>
      {shiftNote}
      {rivalBody}
    </div>
  );
}
