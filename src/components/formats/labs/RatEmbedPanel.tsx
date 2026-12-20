"use client";

import React from "react";
import { Plus, Scale, X } from "lucide-react";
import { map } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { embedSlots } from "./rat-blend-slots";
import { writeNum } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatBlend } from "./use-rat-blend";
import { LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

const INT_CHIPS_PICKER_LABEL = { className: lab.label({ className: "min-w-8" }) } as const;

/** A row of integer chips for i or j. */
function IntChips({
  label,
  values,
  picked,
  onPick,
}: {
  readonly label: string;
  readonly values: number[];
  readonly picked: number;
  readonly onPick: (v: number) => void;
}) {
  const valueButtons = map(values, (v) => {
    const pickValue = () => onPick(v);
    const valueButtonClassName = lab.toggle({ active: v === picked, shape: "circle" });
    return (
      <button key={v} type={BUTTON_TYPE} onClick={pickValue} className={valueButtonClassName}>
        {writeNum(v)}
      </button>
    );
  });
  return (
    <div className={rat.row()}>
      <span {...INT_CHIPS_PICKER_LABEL}>
        <RichMathText text={label} />
      </span>
      {valueButtons}
    </div>
  );
}

const RAT_EMBED_PANEL = {
  goldStep: { className: rat.step({ tone: "gold" }) },
  results: { className: "grid grid-cols-1 gap-3 md:grid-cols-3" },
} as const;

interface EmbedResultsProps {
  readonly blend: RatBlend;
  readonly config: RatBlendConfig;
  readonly slots: ReturnType<typeof embedSlots>;
}

/** The sum, the product and the order, the same on both sides. */
function EmbedResults({ blend, config, slots }: EmbedResultsProps) {
  const orderText = fill(blend.embedBlend.isLeq ? config.embedLeqYes : config.embedLeqNo, slots.diff);
  return (
    <div {...RAT_EMBED_PANEL.results}>
      <div className={rat.result()}>
        <span className={rat.resultHead()}>
          <Plus className={ICON_SIZES.sm} />
          {config.sumHead}
        </span>
        <RichMathText text={fill(config.embedSumLine, slots.sum)} />
      </div>
      <div className={rat.result()}>
        <span className={rat.resultHead()}>
          <X className={ICON_SIZES.sm} />
          {config.productHead}
        </span>
        <RichMathText text={fill(config.embedProductLine, slots.product)} />
      </div>
      <div className={rat.result()}>
        <span className={rat.resultHead()}>
          <Scale className={ICON_SIZES.sm} />
          {config.orderHead}
        </span>
        <RichMathText text={orderText} />
      </div>
    </div>
  );
}

/**
 * The embedding tab: an integer i becomes the blend i_ℚ = [i, 1] (i measures of leaves to one of water), and
 * sums, products and order of integers come out the same whether taken in ℤ or after the embedding.
 */
export function RatEmbedPanel({ config, blend, w }: { readonly config: RatBlendConfig; readonly blend: RatBlend; readonly w: RatWriters }) {
  const { i, j } = blend.ints;
  const slots = embedSlots(blend.embedBlend, i, j, w);
  const chooseFirst = (v: number) => blend.chooseInt("i", v);
  const chooseSecond = (v: number) => blend.chooseInt("j", v);

  return (
    <div className={LAB_STACKS.widest}>
      <RichLine className={rat.note()} text={config.embedIntro} />
      <div className={LAB_STACKS.regular}>
        <IntChips label={config.iLabel} values={config.integers} picked={i} onPick={chooseFirst} />
        <IntChips label={config.jLabel} values={config.integers} picked={j} onPick={chooseSecond} />
      </div>
      <RichLine className={RAT_EMBED_PANEL.goldStep.className} text={fill(config.embedLine, slots.sum)} />
      <EmbedResults blend={blend} config={config} slots={slots} />
    </div>
  );
}
