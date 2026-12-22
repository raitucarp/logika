import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import type { FieldProofConfiguration } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { fill } from "./inverse-math-text";
import type { FieldProofState } from "./use-field-proof";
import { field } from "./OrderedFieldsLabs.styles";

const STEPPER_STEP_ICON = { className: "mx-auto h-3.5 w-3.5" } as const;

interface StepperProps {
  readonly value: number;
  readonly max: number;
  readonly onSet: (nextValue: number) => void;
  readonly less: string;
  readonly more: string;
}

/** A − value + stepper for one natural number of a representative. */
function Stepper({ value, max, onSet, less, more }: StepperProps) {
  const decrease = () => onSet(value - 1);
  const increase = () => onSet(value + 1);
  const isAtZero = value <= 0;
  return (
    <span className={field.stepper()}>
      <button
        type={BUTTON_TYPE}
        aria-label={less}
        disabled={isAtZero}
        onClick={decrease}
        className={field.stepButton()}
      >
        <PiMinusBold {...STEPPER_STEP_ICON} />
      </button>
      <span className={field.stepValue()}>{value}</span>
      <button
        type={BUTTON_TYPE}
        aria-label={more}
        disabled={value >= max}
        onClick={increase}
        className={field.stepButton()}
      >
        <PiPlusBold {...STEPPER_STEP_ICON} />
      </button>
    </span>
  );
}

export const FIELD_PROOF_Z = {
  slipTitle: { className: "text-sm font-semibold text-ink" },
  goldStep: { className: field.step({ tone: "gold" }) },
  okStep: { className: field.step({ tone: "ok" }) },
  slipGrid: { className: "grid grid-cols-1 gap-2 sm:grid-cols-3" },
} as const;

interface SlipBoxProps {
  readonly state: FieldProofState;
  readonly slipIndex: number;
  readonly configuration: FieldProofConfiguration;
  readonly first: number;
  readonly second: number;
}

/** One of the laws on the slips, lit when the step uses it. */
export function SlipBox({ state, slipIndex, configuration, first, second }: SlipBoxProps) {
  const setFirst = (nextValue: number) => state.setRepresentative(slipIndex, "minuend", nextValue);
  const setSecond = (nextValue: number) => state.setRepresentative(slipIndex, "subtrahend", nextValue);
  const slipNameText = configuration.slipNames[slipIndex] ?? "";
  const slipText = `$${fill(configuration.slip, { a: first, b: second })}$`;
  return (
    <div className={field.slipBox()}>
      <span {...FIELD_PROOF_Z.slipTitle}>
        <RichMathText text={slipNameText} /> <RichMathText text={slipText} />
      </span>
      <div className={field.row()}>
        <Stepper
          value={first}
          max={state.maxRepresentative}
          onSet={setFirst}
          less={configuration.lessLabel}
          more={configuration.moreLabel}
        />
        <Stepper
          value={second}
          max={state.maxRepresentative}
          onSet={setSecond}
          less={configuration.lessLabel}
          more={configuration.moreLabel}
        />
      </div>
    </div>
  );
}
