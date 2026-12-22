"use client";

import React from "react";
import { PiPlusBold, PiScalesBold, PiXBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RationalBlendConfiguration } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { embedSlots } from "./rational-blend-slots";
import { writeNumber } from "./rational-math";
import type { RationalWriters } from "./rational-text";
import type { RationalBlend } from "./use-rational-blend";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { rational } from "./RationalsLabs.styles";

const INTEGER_CHIPS_PICKER_LABEL = { className: lab.label({ className: "min-w-8" }) } as const;

interface IntegerChipsProps {
  readonly label: string;
  readonly values: number[];
  readonly picked: number;
  readonly onPick: (integer: number) => void;
}

/** A row of integer chips for i or j. */
function IntegerChips({ label, values, picked, onPick }: IntegerChipsProps) {
  const renderValueButton = (value: number) => {
    const pickValue = () => onPick(value);
    const valueButtonClassName = lab.toggle({ active: value === picked, shape: "circle" });
    return (
      <button key={value} type={BUTTON_TYPE} onClick={pickValue} className={valueButtonClassName}>
        {writeNumber(value)}
      </button>
    );
  };
  const valueButtons = map(values, renderValueButton);
  return (
    <div className={rational.row()}>
      <span {...INTEGER_CHIPS_PICKER_LABEL}>
        <RichMathText text={label} />
      </span>
      {valueButtons}
    </div>
  );
}

const RATIONAL_EMBED_PANEL = {
  goldStep: { className: rational.step({ tone: "gold" }) },
  results: { className: "grid grid-cols-1 gap-3 md:grid-cols-3" },
} as const;

interface EmbedResultsProps {
  readonly blend: RationalBlend;
  readonly configuration: RationalBlendConfiguration;
  readonly slots: ReturnType<typeof embedSlots>;
}

/** The sum, the product and the order, the same on both sides. */
function EmbedResults({ blend, configuration, slots }: EmbedResultsProps) {
  const orderText = fill(
    blend.embedBlend.isLessOrEqual ? configuration.embedLessOrEqualYes : configuration.embedLessOrEqualNo,
    slots.difference
  );
  return (
    <div {...RATIONAL_EMBED_PANEL.results}>
      <div className={rational.result()}>
        <span className={rational.resultHead()}>
          <PiPlusBold className={ICON_SIZES.sm} />
          {configuration.sumHead}
        </span>
        <RichMathText text={fill(configuration.embedSumLine, slots.sum)} />
      </div>
      <div className={rational.result()}>
        <span className={rational.resultHead()}>
          <PiXBold className={ICON_SIZES.sm} />
          {configuration.productHead}
        </span>
        <RichMathText text={fill(configuration.embedProductLine, slots.product)} />
      </div>
      <div className={rational.result()}>
        <span className={rational.resultHead()}>
          <PiScalesBold className={ICON_SIZES.sm} />
          {configuration.orderHead}
        </span>
        <RichMathText text={orderText} />
      </div>
    </div>
  );
}

interface RationalEmbedPanelProps {
  readonly configuration: RationalBlendConfiguration;
  readonly blend: RationalBlend;
  readonly writers: RationalWriters;
}

/**
 * The embedding tab: an integer i becomes the blend i_ℚ = [i, 1] (i measures of leaves to one of water), and
 * sums, products and order of integers come out the same whether taken in ℤ or after the embedding.
 */
export function RationalEmbedPanel({ configuration, blend, writers }: RationalEmbedPanelProps) {
  const { first, second } = blend.ints;
  const slots = embedSlots(blend.embedBlend, first, second, writers);
  const chooseFirst = (integer: number) => blend.chooseInteger("first", integer);
  const chooseSecond = (integer: number) => blend.chooseInteger("second", integer);

  return (
    <div className={LAB_STACKS.widest}>
      <RichLine className={rational.note()} text={configuration.embedIntro} />
      <div className={LAB_STACKS.regular}>
        <IntegerChips
          label={configuration.firstIntegerLabel}
          values={configuration.integers}
          picked={first}
          onPick={chooseFirst}
        />
        <IntegerChips
          label={configuration.secondIntegerLabel}
          values={configuration.integers}
          picked={second}
          onPick={chooseSecond}
        />
      </div>
      <RichLine className={RATIONAL_EMBED_PANEL.goldStep.className} text={fill(configuration.embedLine, slots.sum)} />
      <EmbedResults blend={blend} configuration={configuration} slots={slots} />
    </div>
  );
}
