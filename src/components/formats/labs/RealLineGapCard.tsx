"use client";

import React from "react";
import type { VariantProps } from "class-variance-authority";
import type { RealLineGapConfiguration } from "@/data/schema/real-line-lab";
import { MathTex } from "@/components/MathTex";
import { surface } from "@/components/ui/recipes";
import { LabHeading } from "./LabHeading";
import { GapActions, GapFractionFields, GapPresets, GapZoom } from "./RealLineGapControls";
import { RealLineGapLine } from "./RealLineGapLine";
import { RealLineGapReadout } from "./RealLineGapReadout";
import { useRealLineGap } from "./use-real-line-gap";
import { realLine } from "./RealLineLabs.styles";

const CARD_CLASS_NAME = surface({ padding: "lg", className: "space-y-5" });
const HEADING_TONE = "secondary";
const SWATCH_KINDS = { inside: "inside", bound: "bound", gap: "gap" } as const;

interface LegendItemProps extends Pick<VariantProps<typeof realLine.swatch>, "kind"> {
  readonly label: string;
}

const LegendItem = ({ kind, label }: LegendItemProps) => (
  <span className={realLine.legendItem()}>
    <span className={realLine.swatch({ kind })} />
    {label}
  </span>
);

type GapLegendProps = Pick<RealLineGapConfiguration, "legendInside" | "legendBound" | "legendGap">;

const GapLegend = ({ legendInside, legendBound, legendGap }: GapLegendProps) => (
  <div className={realLine.legend()}>
    <LegendItem kind={SWATCH_KINDS.inside} label={legendInside} />
    <LegendItem kind={SWATCH_KINDS.bound} label={legendBound} />
    <LegendItem kind={SWATCH_KINDS.gap} label={legendGap} />
  </div>
);

interface RealLineGapCardProps {
  readonly configuration: RealLineGapConfiguration;
}

/**
 * Lab 2 · Ambe Tandi's search for the shortest batten that still reaches: the set {p ∈ ℚ : p² < 2 or p < 0} on a
 * bamboo ruler, its upper bounds in gold, and Ne' Lai's shave that beats every proposed bound with a smaller one,
 * however far the ruler is zoomed.
 */
export function RealLineGapCard({ configuration }: RealLineGapCardProps) {
  const gap = useRealLineGap(configuration);
  const { zoom, candidate: otherCandidate, next, steps } = gap;
  const { eyebrow, title, hint, setTex, legendInside, legendBound, legendGap } = configuration;
  const { candidateMark: candidate, improvedMark: improved, negativeNote: negative, decimalMark } = configuration;
  const words = { candidate, improved, negative, decimalMark };
  return (
    <section className={CARD_CLASS_NAME}>
      <LabHeading tone={HEADING_TONE} eyebrow={eyebrow} title={title} hint={hint} />
      <div className={realLine.texBox()}>
        <MathTex tex={setTex} />
      </div>
      <GapPresets configuration={configuration} gap={gap} />
      <GapFractionFields configuration={configuration} gap={gap} />
      <GapActions configuration={configuration} gap={gap} />
      <GapZoom configuration={configuration} gap={gap} />
      <div className={realLine.board()}>
        <RealLineGapLine zoom={zoom} candidate={otherCandidate} next={next} words={words} />
      </div>
      <GapLegend legendInside={legendInside} legendBound={legendBound} legendGap={legendGap} />
      <RealLineGapReadout
        configuration={configuration}
        candidate={otherCandidate}
        next={next}
        steps={steps}
        zoom={zoom}
      />
    </section>
  );
}
