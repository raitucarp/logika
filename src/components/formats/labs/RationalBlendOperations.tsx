"use client";

import React from "react";
import { PiEraserBold, PiPlusBold, PiScalesBold, PiXBold } from "react-icons/pi";
import { every, map, size } from "lodash-es";
import type { RationalBlendConfiguration } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { blendSlots } from "./rational-blend-slots";
import { sameRatio } from "./rational-math";
import type { RationalWriters } from "./rational-text";
import type { RationalBlend, RationalTry } from "./use-rational-blend";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { rational } from "./RationalsLabs.styles";

const RATIONAL_BLEND_OPERATIONS = {
  flipNote: { className: "mt-1 block" },
  sameClassStep: { className: rational.step({ tone: "ok", className: "mt-2" }) },
  orderNote: { className: "mt-1 block font-semibold" },
  historyHead: { className: "flex items-center justify-between gap-2" },
  clearButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "px-3 py-1" }) },
} as const;

interface BlendHistoryProps {
  readonly blend: RationalBlend;
  readonly configuration: RationalBlendConfiguration;
  readonly writers: RationalWriters;
}

/** The blends tried with the same fractions, each with the same result. */
function BlendHistory({ blend, configuration, writers }: BlendHistoryProps) {
  const first = blend.history[0];
  const hasSameResult = ({ sum, product }: RationalTry) =>
    sameRatio(sum, first.sum) && sameRatio(product, first.product);
  const isSteady = size(blend.history) > 1 && every(blend.history, hasSameResult);
  const renderHistoryRow = ({ firstPair, secondPair, sum, product }: RationalTry, index: number) => (
    <RichLine
      key={index}
      text={fill(configuration.historyRow, {
        r: writers.pair(firstPair),
        s: writers.pair(secondPair),
        sum: writers.classText(sum),
        product: writers.classText(product),
        sumv: writers.value(sum),
        productv: writers.value(product),
      })}
    />
  );
  const historyRows = map(blend.history, renderHistoryRow);
  const steadyNote = isSteady ? (
    <RichLine
      className={RATIONAL_BLEND_OPERATIONS.sameClassStep.className}
      text={fill(configuration.sameClassLine, {
        sumv: writers.value(first.sum),
        productv: writers.value(first.product),
      })}
    />
  ) : null;
  return (
    <div className={rational.history()}>
      <LabelledRow
        className={RATIONAL_BLEND_OPERATIONS.historyHead.className}
        label={configuration.historyLabel}
        labelClassName={rational.label()}
      >
        <button {...RATIONAL_BLEND_OPERATIONS.clearButton} onClick={blend.clearHistory}>
          <PiEraserBold className={LAB_LOOKS.leadingIcon} />
          {configuration.clearHistoryLabel}
        </button>
      </LabelledRow>
      {historyRows}
      {steadyNote}
    </div>
  );
}

interface DifferenceResultProps {
  readonly configuration: RationalBlendConfiguration;
  readonly slots: ReturnType<typeof blendSlots>;
  readonly blendResult: RationalBlend["blend"];
}

/** The difference, and which of the two is larger. */
function DifferenceResult({ configuration, slots, blendResult }: DifferenceResultProps) {
  const isFlipped = blendResult.difference.denominator < 0;
  const flipNote = isFlipped ? (
    <span {...RATIONAL_BLEND_OPERATIONS.flipNote}>
      <RichMathText text={fill(configuration.flipLine, slots.difference)} />
    </span>
  ) : null;
  const orderText = fill(
    blendResult.isLessOrEqual ? configuration.lessOrEqualYes : configuration.lessOrEqualNo,
    slots.difference
  );
  return (
    <div className={rational.result()}>
      <span className={rational.resultHead()}>
        <PiScalesBold className={ICON_SIZES.sm} />
        {configuration.orderHead}
      </span>
      <RichMathText text={fill(configuration.differenceLine, slots.difference)} />
      {flipNote}
      <span {...RATIONAL_BLEND_OPERATIONS.orderNote}>
        <RichMathText text={orderText} />
      </span>
    </div>
  );
}

interface RationalBlendOperationsProps {
  readonly configuration: RationalBlendConfiguration;
  readonly blend: RationalBlend;
  readonly writers: RationalWriters;
}

/** The results of one blend: r + s, r × s and the order of r and s, each computed from the representatives. */
export function RationalBlendOperations({ configuration, blend, writers }: RationalBlendOperationsProps) {
  const otherBlend = blend.blend;
  const slots = blendSlots(otherBlend, writers);

  return (
    <div className={rational.panel()}>
      <div className={rational.result()}>
        <span className={rational.resultHead()}>
          <PiPlusBold className={ICON_SIZES.sm} />
          {configuration.sumHead}
        </span>
        <RichMathText text={fill(configuration.sumLine, slots.sum)} />
      </div>
      <div className={rational.result()}>
        <span className={rational.resultHead()}>
          <PiXBold className={ICON_SIZES.sm} />
          {configuration.productHead}
        </span>
        <RichMathText text={fill(configuration.productLine, slots.product)} />
      </div>
      <DifferenceResult configuration={configuration} slots={slots} blendResult={otherBlend} />

      <BlendHistory blend={blend} configuration={configuration} writers={writers} />
    </div>
  );
}
