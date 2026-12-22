"use client";

import React from "react";
import { PiEraserBold, PiRepeatBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { IntegerCalculateConfiguration, IntegerSlip, IntegerTex } from "@/data/schema/integers-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { boxText, pairText } from "./integer-math";
import { IntegerCalculateLog, IntegerCalculateOutcome } from "./IntegerCalculateResult";
import { IntegerEmbedPanel } from "./IntegerEmbedPanel";
import { ZigStepper } from "./ZigStepper";
import { useIntegerCalculate, type IntegerField, type IntegerSide } from "./use-integer-calculate";
import { LAB_STACKS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { integer } from "./IntegersLabs.styles";
import type { IntegerOperationWords } from "@/data/schema/integers-lab-calculate";

interface PickerProps {
  readonly configuration: IntegerCalculateConfiguration;
  readonly side: IntegerSide;
  readonly value: IntegerSlip;
  readonly setField: (side: IntegerSide, field: IntegerField, amount: number) => void;
  readonly swap: (side: IntegerSide) => void;
}

/** One slip on the table: its masuk and keluar, its box, and a button that swaps it for another slip of that box. */
function SlipPicker({ configuration, side, value, setField, swap }: PickerProps) {
  const caption = side === "x" ? configuration.xCaption : configuration.yCaption;
  const swapSide = () => swap(side);
  const changeIn = (amount: number) => setField(side, "masuk", amount);
  const changeOut = (amount: number) => setField(side, "keluar", amount);
  return (
    <div className={integer.pickerCard()}>
      <div className={integer.pickerHead()}>
        <span>
          {caption} {pairText(value)} · {boxText(value)}
        </span>
        <LabAction icon={PiRepeatBold} label={fill(configuration.swapLabel, { name: caption })} onClick={swapSide} />
      </div>
      <div className={integer.row()}>
        <ZigStepper label={configuration.masukLabel} value={value.masuk} max={configuration.max} onChange={changeIn} />
        <ZigStepper
          label={configuration.keluarLabel}
          value={value.keluar}
          max={configuration.max}
          onChange={changeOut}
        />
      </div>
    </div>
  );
}

const INTEGER_CALCULATE_CARD = {
  firstPicker: { side: "x" },
  secondPicker: { side: "y" },
} as const;

interface IntegerCalculateCardProps {
  readonly configuration: IntegerCalculateConfiguration;
  readonly tex: IntegerTex;
}

/**
 * Lab 2 · the box calculator: +, × and ≤ of boxes are defined through one slip of each box. Swap a slip for
 * another of the same box and the log shows the result staying in its box (the operations are well defined);
 * the last tab sends each natural number n to the box [n, 0] and checks that sums, products and order survive.
 */
export function IntegerCalculateCard({ configuration, tex }: IntegerCalculateCardProps) {
  const state = useIntegerCalculate(configuration);
  const words = state.operationWords;
  const renderOperationButton = ({ id, label }: IntegerOperationWords) => {
    const chooseThisOperation = () => state.chooseOperation(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseThisOperation}
        className={lab.toggle({ active: id === state.operation })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const operationButtons = map(configuration.operations, renderOperationButton);
  const operationBox = words ? (
    <div className={LAB_STACKS.regular}>
      <RichLine className={integer.note()} text={words.note} />
      <FormulaBox className={integer.texBox()} tex={words.ruleTex} />
    </div>
  ) : null;
  const calculateBody =
    state.operation === "embed" ? (
      <IntegerEmbedPanel
        configuration={configuration}
        tex={tex}
        firstNumber={state.firstNatural}
        secondNumber={state.secondNatural}
        setFirstNumber={state.setFirstNatural}
        setSecondNumber={state.setSecondNatural}
      />
    ) : (
      <div className={integer.layout()}>
        <div className={integer.panel()}>
          <div className={integer.pickers()}>
            <SlipPicker
              configuration={configuration}
              {...INTEGER_CALCULATE_CARD.firstPicker}
              value={state.x}
              setField={state.setField}
              swap={state.swap}
            />
            <SlipPicker
              configuration={configuration}
              {...INTEGER_CALCULATE_CARD.secondPicker}
              value={state.y}
              setField={state.setField}
              swap={state.swap}
            />
          </div>
          <IntegerCalculateOutcome
            configuration={configuration}
            tex={tex}
            operation={state.operation}
            x={state.x}
            y={state.y}
          />
        </div>
        <div className={integer.panel()}>
          <IntegerCalculateLog configuration={configuration} log={state.log} steady={state.steady} />
          <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={state.clearLog} />
        </div>
      </div>
    );
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <div className={integer.row()}>{operationButtons}</div>
      {operationBox}

      {calculateBody}
    </LabCard>
  );
}
