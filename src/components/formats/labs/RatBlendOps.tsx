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
export function RatBlendOps({ config, blend, w }: { config: RatBlendConfig; blend: RatBlend; w: RatWriters }) {
  const b = blend.blend;
  const slots = blendSlots(b, w);
  const first = blend.history[0];
  const steady = size(blend.history) > 1 && every(blend.history, (t) => sameRatio(t.sum, first.sum) && sameRatio(t.product, first.product));
  const flipped = b.diff.b < 0;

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
        {flipped && <span className="mt-1 block"><RichMathText text={fill(config.flipLine, slots.diff)} /></span>}
        <span className="mt-1 block font-semibold"><RichMathText text={fill(b.leq ? config.leqYes : config.leqNo, slots.diff)} /></span>
      </div>

      <div className={rat.history()}>
        <div className="flex items-center justify-between gap-2">
          <span className={rat.label()}>{config.historyLabel}</span>
          <button type="button" onClick={blend.clearHistory} className={lab.toggle({ outlined: true, className: "px-3 py-1" })}>
            <Eraser className="mr-1 inline h-3.5 w-3.5" />{config.clearHistoryLabel}
          </button>
        </div>
        {map(blend.history, (t, i) => (
          <p key={i}>
            <RichMathText
              text={fill(config.historyRow, { r: w.pair(t.r), s: w.pair(t.s), sum: w.cls(t.sum), product: w.cls(t.product), sumv: w.value(t.sum), productv: w.value(t.product) })}
            />
          </p>
        ))}
        {steady && (
          <p className={rat.step({ tone: "ok", className: "mt-2" })}>
            <RichMathText text={fill(config.sameClassLine, { sumv: w.value(first.sum), productv: w.value(first.product) })} />
          </p>
        )}
      </div>
    </div>
  );
}
