"use client";

import React from "react";
import { Eraser, Plus, Scale, X } from "lucide-react";
import { every, map, size } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { blendSlots } from "./rat-blend-slots";
import { sameRatio } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatBlend } from "./use-rat-blend";
import { LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

const RAT_BLEND_OPS = {
  flipNote: { className: "mt-1 block" },
  sameClassStep: { className: rat.step({ tone: "ok", className: "mt-2" }) },
  orderNote: { className: "mt-1 block font-semibold" },
  historyHead: { className: "flex items-center justify-between gap-2" },
  clearButton: { type: BUTTON_TYPE, className: lab.toggle({ outlined: true, className: "px-3 py-1" }) },
} as const;

interface BlendHistoryProps {
  readonly blend: RatBlend;
  readonly config: RatBlendConfig;
  readonly w: RatWriters;
}

/** The blends tried with the same fractions, each with the same result. */
function BlendHistory({ blend, config, w }: BlendHistoryProps) {
  const first = blend.history[0];
  const isSteady =
    size(blend.history) > 1 && every(blend.history, ({ sum, product }) => sameRatio(sum, first.sum) && sameRatio(product, first.product));
  const historyRows = map(blend.history, ({ r, s, sum, product }, i) => (
    <RichLine
      key={i}
      text={fill(config.historyRow, {
        r: w.pair(r),
        s: w.pair(s),
        sum: w.cls(sum),
        product: w.cls(product),
        sumv: w.value(sum),
        productv: w.value(product),
      })}
    />
  ));
  const steadyNote = isSteady ? (
    <RichLine
      className={RAT_BLEND_OPS.sameClassStep.className}
      text={fill(config.sameClassLine, { sumv: w.value(first.sum), productv: w.value(first.product) })}
    />
  ) : null;
  return (
    <div className={rat.history()}>
      <LabelledRow className={RAT_BLEND_OPS.historyHead.className} label={config.historyLabel} labelClassName={rat.label()}>
        <button {...RAT_BLEND_OPS.clearButton} onClick={blend.clearHistory}>
          <Eraser className={LAB_LOOKS.leadingIcon} />
          {config.clearHistoryLabel}
        </button>
      </LabelledRow>
      {historyRows}
      {steadyNote}
    </div>
  );
}

interface DifferenceResultProps {
  readonly config: RatBlendConfig;
  readonly slots: ReturnType<typeof blendSlots>;
  readonly b: RatBlend["blend"];
}

/** The difference, and which of the two is larger. */
function DifferenceResult({ config, slots, b }: DifferenceResultProps) {
  const isFlipped = b.diff.b < 0;
  const flipNote = isFlipped ? (
    <span {...RAT_BLEND_OPS.flipNote}>
      <RichMathText text={fill(config.flipLine, slots.diff)} />
    </span>
  ) : null;
  const orderText = fill(b.isLeq ? config.leqYes : config.leqNo, slots.diff);
  return (
    <div className={rat.result()}>
      <span className={rat.resultHead()}>
        <Scale className={ICON_SIZES.sm} />
        {config.orderHead}
      </span>
      <RichMathText text={fill(config.diffLine, slots.diff)} />
      {flipNote}
      <span {...RAT_BLEND_OPS.orderNote}>
        <RichMathText text={orderText} />
      </span>
    </div>
  );
}

/** The results of one blend: r + s, r × s and the order of r and s, each computed from the representatives. */
export function RatBlendOps({ config, blend, w }: { readonly config: RatBlendConfig; readonly blend: RatBlend; readonly w: RatWriters }) {
  const b = blend.blend;
  const slots = blendSlots(b, w);

  return (
    <div className={rat.panel()}>
      <div className={rat.result()}>
        <span className={rat.resultHead()}>
          <Plus className={ICON_SIZES.sm} />
          {config.sumHead}
        </span>
        <RichMathText text={fill(config.sumLine, slots.sum)} />
      </div>
      <div className={rat.result()}>
        <span className={rat.resultHead()}>
          <X className={ICON_SIZES.sm} />
          {config.productHead}
        </span>
        <RichMathText text={fill(config.productLine, slots.product)} />
      </div>
      <DifferenceResult config={config} slots={slots} b={b} />

      <BlendHistory blend={blend} config={config} w={w} />
    </div>
  );
}
