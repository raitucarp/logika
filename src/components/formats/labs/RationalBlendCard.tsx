"use client";

import React from "react";
import { find, map } from "lodash-es";
import type { RationalBlendConfiguration, RationalBlendClass } from "@/data/schema/rationals-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RationalBlendOperations } from "./RationalBlendOperations";
import { RationalEmbedPanel } from "./RationalEmbedPanel";
import { scaled } from "./rational-math";
import { pourable, teaHex } from "./rational-tea";
import type { RationalWriters } from "./rational-text";
import { useRationalBlend, type RationalBlend, type RationalBlendTab, type RationalSide } from "./use-rational-blend";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { rational } from "./RationalsLabs.styles";

interface RenderTabButtonInput {
  id: RationalBlendTab;
  label: string;
}

interface SidePickerProps {
  readonly configuration: RationalBlendConfiguration;
  readonly blend: RationalBlend;
  readonly side: RationalSide;
  readonly writers: RationalWriters;
}

/** One side of the calculator: which class (by its simplest member) and which representative ⟨ka, kb⟩ of it. */
function SidePicker({ configuration, blend, side, writers }: SidePickerProps) {
  const pick = blend.sides[side];
  const tone = side === "first" ? "gold" : "teal";
  const base = find(configuration.classes, { id: pick.classId })?.pair ?? { numerator: 0, denominator: 1 };
  const sideLabel = side === "first" ? configuration.firstLabel : configuration.secondLabel;
  const teaStyle: React.CSSProperties = { backgroundColor: teaHex(base) };
  const teaSwatch = pourable(base) ? <span className={rational.swatch()} style={teaStyle} /> : null;
  const renderClassButton = ({ id, label }: RationalBlendClass) => {
    const chooseThisClass = () => blend.chooseClass(side, id);
    const classButtonClassName = lab.toggle({ active: id === pick.classId, outlined: true });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisClass} className={classButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };
  const classButtons = map(configuration.classes, renderClassButton);
  const renderFactorButton = (factor: number) => {
    const chooseThisFactor = () => blend.chooseFactor(side, factor);
    const factorButtonClassName = lab.toggle({
      active: factor === pick.multiplier,
      outlined: true,
      shape: "tile",
      className: "px-2.5",
    });
    return (
      <button key={factor} type={BUTTON_TYPE} onClick={chooseThisFactor} className={factorButtonClassName}>
        {writers.stagePair(scaled(base, factor))}
      </button>
    );
  };
  const factorButtons = map(configuration.factors, renderFactorButton);
  return (
    <div className={rational.side()}>
      <div className={rational.sideHead({ tone })}>
        <span>{sideLabel}</span>
        {teaSwatch}
      </div>
      <div className={rational.row()}>{classButtons}</div>
      <span className={rational.label()}>{configuration.representativeLabel}</span>
      <div className={rational.row()}>{factorButtons}</div>
    </div>
  );
}

const RATIONAL_BLEND_CARD = {
  column: { className: "min-w-0 space-y-3" },
  firstPicker: { side: "first" },
  secondPicker: { side: "second" },
} as const;

interface RationalBlendCardProps {
  readonly configuration: RationalBlendConfiguration;
  readonly writers: RationalWriters;
}

/**
 * Lab 2 · Nek Saniah's blend book. Two classes, each picked by any representative: the sum [ad + bc, bd], the
 * product [ac, bd] and the order (by the sign of s − r) are computed from the representatives, and the history
 * shows the result's class staying put when a representative is swapped. The second tab embeds ℤ as [i, 1].
 */
export function RationalBlendCard({ configuration, writers }: RationalBlendCardProps) {
  const blend = useRationalBlend(configuration);
  const tabs: { id: RationalBlendTab; label: string }[] = [
    { id: "ops", label: configuration.operationsTab },
    { id: "embed", label: configuration.embedTab },
  ];
  const renderTabButton = ({ id, label }: RenderTabButtonInput) => {
    const chooseTab = () => blend.setTab(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseTab} className={lab.segmentItem({ active: id === blend.tab })}>
        {label}
      </button>
    );
  };

  const tabButtons = map(tabs, renderTabButton);
  const tabBody =
    blend.tab === "ops" ? (
      <div className={rational.layout()}>
        <div {...RATIONAL_BLEND_CARD.column}>
          <SidePicker
            configuration={configuration}
            blend={blend}
            {...RATIONAL_BLEND_CARD.firstPicker}
            writers={writers}
          />
          <SidePicker
            configuration={configuration}
            blend={blend}
            {...RATIONAL_BLEND_CARD.secondPicker}
            writers={writers}
          />
        </div>
        <RationalBlendOperations configuration={configuration} blend={blend} writers={writers} />
      </div>
    ) : (
      <RationalEmbedPanel configuration={configuration} blend={blend} writers={writers} />
    );
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <div className={LAB_LOOKS.segment}>{tabButtons}</div>

      {tabBody}
    </LabCard>
  );
}
