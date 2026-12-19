"use client";

import React from "react";
import type { VariantProps } from "class-variance-authority";
import type { RlnGapConfig } from "@/data/schema/real-line-lab";
import { MathTex } from "@/components/MathTex";
import { surface } from "@/components/ui/recipes";
import { LabHeading } from "./LabHeading";
import { GapActions, GapFractionFields, GapPresets, GapZoom } from "./RlnGapControls";
import { RlnGapLine } from "./RlnGapLine";
import { RlnGapReadout } from "./RlnGapReadout";
import { useRlnGap } from "./use-rln-gap";
import { rln } from "./RealLineLabs.styles";

const CARD_CLASS_NAME = surface({ padding: "lg", className: "space-y-5" });
const HEADING_TONE = "secondary";
const SWATCH_KINDS = { inside: "inside", bound: "bound", gap: "gap" } as const;

interface LegendItemProps extends Pick<VariantProps<typeof rln.swatch>, "kind"> {
  readonly label: string;
}

const LegendItem = ({ kind, label }: LegendItemProps) => (
  <span className={rln.legendItem()}><span className={rln.swatch({ kind })} />{label}</span>
);

const GapLegend = ({ legendInside, legendBound, legendGap }: Pick<RlnGapConfig, "legendInside" | "legendBound" | "legendGap">) => (
  <div className={rln.legend()}>
    <LegendItem kind={SWATCH_KINDS.inside} label={legendInside} />
    <LegendItem kind={SWATCH_KINDS.bound} label={legendBound} />
    <LegendItem kind={SWATCH_KINDS.gap} label={legendGap} />
  </div>
);

/**
 * Lab 2 · Ambe Tandi's search for the shortest batten that still reaches: the set {p ∈ ℚ : p² < 2 or p < 0} on a
 * bamboo ruler, its upper bounds in gold, and Ne' Lai's shave that beats every proposed bound with a smaller one,
 * however far the ruler is zoomed.
 */
export function RlnGapCard({ config }: { readonly config: RlnGapConfig }) {
  const gap = useRlnGap(config);
  const { zoom, cand, next, steps } = gap;
  const { eyebrow, title, hint, setTex, legendInside, legendBound, legendGap } = config;
  const { candidateMark: candidate, improvedMark: improved, negativeNote: negative, decimalMark } = config;
  const words = { candidate, improved, negative, decimalMark };
  return (
    <section className={CARD_CLASS_NAME}>
      <LabHeading tone={HEADING_TONE} eyebrow={eyebrow} title={title} hint={hint} />
      <div className={rln.texBox()}><MathTex tex={setTex} /></div>
      <GapPresets config={config} gap={gap} />
      <GapFractionFields config={config} gap={gap} />
      <GapActions config={config} gap={gap} />
      <GapZoom config={config} gap={gap} />
      <div className={rln.board()}>
        <RlnGapLine zoom={zoom} cand={cand} next={next} words={words} />
      </div>
      <GapLegend legendInside={legendInside} legendBound={legendBound} legendGap={legendGap} />
      <RlnGapReadout config={config} cand={cand} next={next} steps={steps} zoom={zoom} />
    </section>
  );
}
