"use client";

import React from "react";
import { PiMagnifyingGlassBold, PiMagnifyingGlassPlusBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { CauchyFraction } from "@/data/schema/cauchy-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS, RANGE_TYPE } from "./lab-looks";
import { lab } from "./lab.styles";
import { cauchy } from "./CauchyLabs.styles";

interface RenderSequenceButtonInput {
  id: string;
  label: string;
}

interface CauchyChipsProps {
  readonly label: string;
  readonly items: { id: string; label: string }[];
  readonly active: number;
  readonly onPick: (index: number) => void;
}

/** A row of chips: the sequences (or pairs) on offer. */
export function CauchyChips({ label, items, active, onPick }: CauchyChipsProps) {
  const renderSequenceButton = ({ id, label }: RenderSequenceButtonInput, index: number) => {
    const pickSequence = () => onPick(index);
    const sequenceButtonClassName = lab.toggle({ active: index === active, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickSequence} className={sequenceButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const sequenceButtons = map(items, renderSequenceButton);
  return (
    <LabelledRow className={LAB_STACKS.close} label={label} labelClassName={LAB_LOOKS.smallCapsLabel}>
      <div className={cauchy.row()}>{sequenceButtons}</div>
    </LabelledRow>
  );
}

interface CauchyEpsilonChipsProps {
  readonly label: string;
  readonly epsilons: CauchyFraction[];
  readonly active: number;
  readonly onPick: (index: number) => void;
}

/** The choice of ε (a positive rational), shown as fractions. */
export function CauchyEpsilonChips({ label, epsilons, active, onPick }: CauchyEpsilonChipsProps) {
  const renderEpsilonButton = ({ denominator, numerator }: CauchyFraction, index: number) => {
    const pickEpsilon = () => onPick(index);
    const epsilonText = denominator === 1 ? numerator : `${numerator}/${denominator}`;
    const epsilonButtonKey = `${numerator}/${denominator}`;
    const epsilonButtonClassName = lab.toggle({ active: index === active, shape: "tile", className: "px-3" });
    return (
      <button key={epsilonButtonKey} type={BUTTON_TYPE} onClick={pickEpsilon} className={epsilonButtonClassName}>
        {epsilonText}
      </button>
    );
  };
  const epsilonButtons = map(epsilons, renderEpsilonButton);
  return (
    <LabelledRow className={cauchy.row()} label={label}>
      {epsilonButtons}
    </LabelledRow>
  );
}

interface CauchyLimitRowProps {
  readonly label: string;
  readonly limit: number;
  readonly maxLimit: number;
  readonly findLabel: string;
  readonly zoomLabel: string;
  readonly isZoomed: boolean;
  readonly onLimitChange: (limit: number) => void;
  readonly onFind: () => void;
  readonly onZoom: () => void;
}

const CAUCHY_LIMIT_ROW_LIMIT_SLIDER = { type: RANGE_TYPE, min: 0, className: cauchy.slider() } as const;

/** ℓ on a slider, with Bapa Lodo's “find ℓ” and a zoom onto the terms beyond ℓ. */
export function CauchyLimitRow(props: CauchyLimitRowProps) {
  const changeLimit = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    props.onLimitChange(Number(target.value));
  const zoomButtonClassName = lab.toggle({ active: props.isZoomed, outlined: true });
  return (
    <div className={LAB_STACKS.regular}>
      <LabelledRow className={cauchy.sliderRow()} label={props.label}>
        <input
          {...CAUCHY_LIMIT_ROW_LIMIT_SLIDER}
          max={props.maxLimit}
          value={props.limit}
          onChange={changeLimit}
          aria-label={props.label}
        />
        <span className={cauchy.value()}>{props.limit}</span>
      </LabelledRow>
      <div className={cauchy.row()}>
        <LabAction
          icon={PiMagnifyingGlassBold}
          label={props.findLabel}
          onClick={props.onFind}
          className={LAB_BUTTONS.main}
        />
        <LabAction
          icon={PiMagnifyingGlassPlusBold}
          label={props.zoomLabel}
          onClick={props.onZoom}
          aria-pressed={props.isZoomed}
          className={zoomButtonClassName}
        />
      </div>
    </div>
  );
}
