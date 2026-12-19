"use client";

import React from "react";
import { Eraser, Plus, Scale, X } from "lucide-react";
import { every, map, size } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { blendSlots } from "./rat-blend-slots";
import { sameRatio } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatBlend } from "./use-rat-blend";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

/** The results of one blend: r + s, r × s and the order of r and s, each computed from the representatives. */
export function RatBlendOps({ config, blend, w }: { readonly config: RatBlendConfig; readonly blend: RatBlend; readonly w: RatWriters }) {
  const b = blend.blend;
  const slots = blendSlots(b, w);
  const first = blend.history[0];
  const isSteady = size(blend.history) > 1 && every(blend.history, ({ sum, product }) => sameRatio(sum, first.sum) && sameRatio(product, first.product));
  const isFlipped = b.diff.b < 0;

  const flipNote = isFlipped ? <span className="mt-1 block"><RichMathText text={fill(config.flipLine, slots.diff)} /></span> : null;
  const orderText = fill(b.isLeq ? config.leqYes : config.leqNo, slots.diff);
  const historyRows = map(blend.history, ({ r, s, sum, product }, i) => (
    <p key={i}>
      <RichMathText
        text={fill(config.historyRow, { r: w.pair(r), s: w.pair(s), sum: w.cls(sum), product: w.cls(product), sumv: w.value(sum), productv: w.value(product) })}
      />
    </p>
  ));
  const steadyNote = isSteady ? (
    <p className={rat.step({ tone: "ok", className: "mt-2" })}>
      <RichMathText text={fill(config.sameClassLine, { sumv: w.value(first.sum), productv: w.value(first.product) })} />
    </p>
  ) : null;
  return (
    <div className={rat.panel()}>
      <div className={rat.result()}>
        <span className={rat.resultHead()}><Plus className="h-3.5 w-3.5" />{config.sumHead}</span>
        <RichMathText text={fill(config.sumLine, slots.sum)} />
      </div>
      <div className={rat.result()}>
        <span className={rat.resultHead()}><X className="h-3.5 w-3.5" />{config.productHead}</span>
        <RichMathText text={fill(config.productLine, slots.product)} />
      </div>
      <div className={rat.result()}>
        <span className={rat.resultHead()}><Scale className="h-3.5 w-3.5" />{config.orderHead}</span>
        <RichMathText text={fill(config.diffLine, slots.diff)} />
        {flipNote}
        <span className="mt-1 block font-semibold"><RichMathText text={orderText} /></span>
      </div>

      <div className={rat.history()}>
        <div className="flex items-center justify-between gap-2">
          <span className={rat.label()}>{config.historyLabel}</span>
          <button type="button" onClick={blend.clearHistory} className={lab.toggle({ outlined: true, className: "px-3 py-1" })}>
            <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearHistoryLabel}
          </button>
        </div>
        {historyRows}
        {steadyNote}
      </div>
    </div>
  );
}
