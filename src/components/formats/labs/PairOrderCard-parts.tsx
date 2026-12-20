"use client";

import React from "react";
import { ArrowLeftRight } from "lucide-react";
import { uniq } from "lodash-es";
import type { PairsLabPairConfig } from "@/data/schema/pairs-lab";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { pairTex, setTex } from "./pairs-math";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { pairOrder as s } from "./PairOrderCard.styles";

function SlotPicker({
  label,
  slot,
  elements,
  value,
  onPick,
}: {
  readonly label: string;
  readonly slot: "first" | "second";
  readonly elements: string[];
  readonly value: string;
  readonly onPick: (v: string) => void;
}) {
  const elementButtons = elements.map((el) => {
    const pickElement = () => onPick(el);
    const elementButtonClassName = lab.toggle({ active: value === el, shape: "circle" });
    return (
      <button key={el} type={BUTTON_TYPE} onClick={pickElement} className={elementButtonClassName}>
        {el}
      </button>
    );
  });
  return (
    <div className={s.pickRow()}>
      <span className={s.pickLabel({ slot })}>{label}</span>
      {elementButtons}
    </div>
  );
}

const PAIR_ORDER_CARD = {
  board: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-3" }) },
  firstPicker: { slot: "first" },
  secondPicker: { slot: "second" },
  equalPanel: { className: s.panel({ verdict: "equal" }) },
  equalVerdict: { className: s.verdict({ equal: true }) },
} as const;

interface PairVerdictsProps {
  readonly first: string;
  readonly second: string;
  readonly isSame: boolean;
  readonly config: PairsLabPairConfig;
}

/** Whether the set and the pair survive the swap. */
export function PairVerdicts({ first, second, isSame, config }: PairVerdictsProps) {
  const unorderedTex = `${setTex(uniq([first, second]))} = ${setTex(uniq([second, first]))}`;
  const orderedTex = `${pairTex(first, second)} ${isSame ? "=" : "\\neq"} ${pairTex(second, first)}`;
  const panelClass = s.panel({ verdict: isSame ? "equal" : "different" });
  const verdictText = isSame ? config.equalVerdict : config.differentVerdict;
  return (
    <div className={LAB_LOOKS.twoColumns}>
      <div {...PAIR_ORDER_CARD.equalPanel}>
        <LabelledRow className={lab.headerRow()} label={config.unorderedLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
          <span {...PAIR_ORDER_CARD.equalVerdict}>{config.equalVerdict}</span>
        </LabelledRow>
        <FormulaBox className={s.formula()} tex={unorderedTex} />
      </div>
      <div className={panelClass}>
        <LabelledRow className={lab.headerRow()} label={config.orderedLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
          <span className={s.verdict({ equal: isSame })}>{verdictText}</span>
        </LabelledRow>
        <FormulaBox className={s.formula()} tex={orderedTex} />
      </div>
    </div>
  );
}

interface ElementPickersProps {
  readonly config: PairsLabPairConfig;
  readonly first: string;
  readonly setFirst: React.Dispatch<React.SetStateAction<string>>;
  readonly second: string;
  readonly setSecond: React.Dispatch<React.SetStateAction<string>>;
  readonly swapElements: () => void;
}

/** Choose the first and the second element, or swap them. */
export function ElementPickers({ config, first, setFirst, second, setSecond, swapElements }: ElementPickersProps) {
  return (
    <div {...PAIR_ORDER_CARD.board}>
      <SlotPicker label={config.firstLabel} {...PAIR_ORDER_CARD.firstPicker} elements={config.elements} value={first} onPick={setFirst} />
      <SlotPicker
        label={config.secondLabel}
        {...PAIR_ORDER_CARD.secondPicker}
        elements={config.elements}
        value={second}
        onPick={setSecond}
      />
      <button type={BUTTON_TYPE} onClick={swapElements} className={s.swap()}>
        <ArrowLeftRight className={ICON_SIZES.sm} /> {config.swapLabel}
      </button>
    </div>
  );
}
