"use client";

import React from "react";
import { Plus, Scale, X } from "lucide-react";
import { map } from "lodash-es";
import type { RatBlendConfig } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { embedSlots } from "./rat-blend-slots";
import { writeNum } from "./rat-math";
import type { RatWriters } from "./rat-text";
import type { RatBlend } from "./use-rat-blend";
import { lab } from "./lab.styles";
import { rat } from "./RationalsLabs.styles";

/** A row of integer chips for i or j. */
function IntChips({ label, values, picked, onPick }: { label: string; values: number[]; picked: number; onPick: (v: number) => void }) {
  return (
    <div className={rat.row()}>
      <span className={lab.label({ className: "min-w-8" })}><RichMathText text={label} /></span>
      {map(values, (v) => (
        <button key={v} type="button" onClick={() => onPick(v)} className={lab.toggle({ active: v === picked, shape: "circle" })}>
          {writeNum(v)}
        </button>
      ))}
    </div>
  );
}

/**
 * The embedding tab: an integer i becomes the blend i_ℚ = [i, 1] (i measures of leaves to one of water), and
 * sums, products and order of integers come out the same whether taken in ℤ or after the embedding.
 */
export function RatEmbedPanel({ config, blend, w }: { config: RatBlendConfig; blend: RatBlend; w: RatWriters }) {
  const { i, j } = blend.ints;
  const slots = embedSlots(blend.embedBlend, i, j, w);
  return (
    <div className="space-y-4">
      <p className={rat.note()}><RichMathText text={config.embedIntro} /></p>
      <div className="space-y-2">
        <IntChips label={config.iLabel} values={config.integers} picked={i} onPick={(v) => blend.chooseInt("i", v)} />
        <IntChips label={config.jLabel} values={config.integers} picked={j} onPick={(v) => blend.chooseInt("j", v)} />
      </div>
      <p className={rat.step({ tone: "gold" })}><RichMathText text={fill(config.embedLine, slots.sum)} /></p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className={rat.result()}>
          <span className={rat.resultHead()}><Plus className="h-3.5 w-3.5" />{config.sumHead}</span>
          <RichMathText text={fill(config.embedSumLine, slots.sum)} />
        </div>
        <div className={rat.result()}>
          <span className={rat.resultHead()}><X className="h-3.5 w-3.5" />{config.productHead}</span>
          <RichMathText text={fill(config.embedProductLine, slots.product)} />
        </div>
        <div className={rat.result()}>
          <span className={rat.resultHead()}><Scale className="h-3.5 w-3.5" />{config.orderHead}</span>
          <RichMathText text={fill(blend.embedBlend.leq ? config.embedLeqYes : config.embedLeqNo, slots.diff)} />
        </div>
      </div>
    </div>
  );
}
