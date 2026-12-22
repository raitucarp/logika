"use client";

import React from "react";
import { PiArrowsLeftRightBold } from "react-icons/pi";
import { uniq } from "lodash-es";
import type { PairsLabPairConfiguration } from "@/data/schema/pairs-lab";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { pairTex, setTex } from "./pairs-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairOrder as pairOrderStyles } from "./PairOrderCard.styles";

interface SlotPickerProps {
  readonly label: string;
  readonly slot: "first" | "second";
  readonly elements: string[];
  readonly value: string;
  readonly onPick: (element: string) => void;
}

function SlotPicker({ label, slot, elements, value, onPick }: SlotPickerProps) {
  const renderElementButton = (element: string) => {
    const pickElement = () => onPick(element);
    const elementButtonClassName = lab.toggle({ active: value === element, shape: "circle" });
    return (
      <button key={element} type={BUTTON_TYPE} onClick={pickElement} className={elementButtonClassName}>
        {element}
      </button>
    );
  };
  const elementButtons = elements.map(renderElementButton);
  return (
    <div className={pairOrderStyles.pickRow()}>
      <span className={pairOrderStyles.pickLabel({ slot })}>{label}</span>
      {elementButtons}
    </div>
  );
}

const PAIR_ORDER_CARD = {
  board: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-3" }) },
  firstPicker: { slot: "first" },
  secondPicker: { slot: "second" },
  equalPanel: { className: pairOrderStyles.panel({ verdict: "equal" }) },
  equalVerdict: { className: pairOrderStyles.verdict({ equal: true }) },
} as const;

interface PairVerdictsProps {
  readonly first: string;
  readonly second: string;
  readonly isSame: boolean;
  readonly configuration: PairsLabPairConfiguration;
}

/** Whether the set and the pair survive the swap. */
export function PairVerdicts({ first, second, isSame, configuration }: PairVerdictsProps) {
  const unorderedTex = `${setTex(uniq([first, second]))} = ${setTex(uniq([second, first]))}`;
  const orderedTex = `${pairTex(first, second)} ${isSame ? "=" : "\\neq"} ${pairTex(second, first)}`;
  const panelClass = pairOrderStyles.panel({ verdict: isSame ? "equal" : "different" });
  const verdictText = isSame ? configuration.equalVerdict : configuration.differentVerdict;
  return (
    <div className={LAB_LOOKS.twoColumns}>
      <div {...PAIR_ORDER_CARD.equalPanel}>
        <LabelledRow
          className={lab.headerRow()}
          label={configuration.unorderedLabel}
          labelClassName={LAB_LOOKS.smallCapsLabel}
        >
          <span {...PAIR_ORDER_CARD.equalVerdict}>{configuration.equalVerdict}</span>
        </LabelledRow>
        <FormulaBox className={pairOrderStyles.formula()} tex={unorderedTex} />
      </div>
      <div className={panelClass}>
        <LabelledRow
          className={lab.headerRow()}
          label={configuration.orderedLabel}
          labelClassName={LAB_LOOKS.smallCapsLabel}
        >
          <span className={pairOrderStyles.verdict({ equal: isSame })}>{verdictText}</span>
        </LabelledRow>
        <FormulaBox className={pairOrderStyles.formula()} tex={orderedTex} />
      </div>
    </div>
  );
}

interface ElementPickersProps {
  readonly configuration: PairsLabPairConfiguration;
  readonly first: string;
  readonly setFirst: React.Dispatch<React.SetStateAction<string>>;
  readonly second: string;
  readonly setSecond: React.Dispatch<React.SetStateAction<string>>;
  readonly swapElements: () => void;
}

/** Choose the first and the second element, or swap them. */
export function ElementPickers({
  configuration,
  first,
  setFirst,
  second,
  setSecond,
  swapElements,
}: ElementPickersProps) {
  return (
    <div {...PAIR_ORDER_CARD.board}>
      <SlotPicker
        label={configuration.firstLabel}
        {...PAIR_ORDER_CARD.firstPicker}
        elements={configuration.elements}
        value={first}
        onPick={setFirst}
      />
      <SlotPicker
        label={configuration.secondLabel}
        {...PAIR_ORDER_CARD.secondPicker}
        elements={configuration.elements}
        value={second}
        onPick={setSecond}
      />
      <button type={BUTTON_TYPE} onClick={swapElements} className={pairOrderStyles.swap()}>
        <PiArrowsLeftRightBold className={ICON_SIZES.sm} /> {configuration.swapLabel}
      </button>
    </div>
  );
}
