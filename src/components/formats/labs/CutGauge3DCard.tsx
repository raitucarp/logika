"use client";

import React from "react";
import { map } from "lodash-es";
import type { CutGaugeConfiguration, CutLevel } from "@/data/schema/cuts-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { CutGauge3D } from "./CutGauge3D";
import { useCutGauge } from "./use-cut-gauge";
import { compareFractionToReal } from "./cut-real";
import { fill } from "./inverse-math-text";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_STACKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { cut } from "./CutsLabs.styles";
import type { CutZoom } from "@/data/schema/cuts-lab-gauge";
import { GaugeButtons, GaugeNotes } from "./CutGauge3DCard-parts";

interface CutGauge3DCardProps {
  readonly configuration: CutGaugeConfiguration;
}

/**
 * Lab 3 · the gauge of Lake Limboto in 3D: the water line cuts the post of fraction notches. Every notch below it
 * is submerged, and however far the post is zoomed there is never a highest submerged notch.
 */
export function CutGauge3DCard({ configuration }: CutGauge3DCardProps) {
  const gauge = useCutGauge(configuration);
  const isWet = gauge.pickedFraction ? compareFractionToReal(gauge.pickedFraction, gauge.level) < 0 : false;
  const tag =
    gauge.picked === null
      ? null
      : fill(isWet ? configuration.pickIn : configuration.pickOut, { q: gauge.pickedText, level: gauge.levelText });
  const renderLevelButton = ({ id, label }: CutLevel) => {
    const chooseLevel = () => gauge.pickLevel(id);
    const levelButtonClassName = lab.toggle({ active: id === gauge.levelId, outlined: true });
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === gauge.levelId}
        onClick={chooseLevel}
        className={levelButtonClassName}
      >
        <RichMathText text={label} />
      </button>
    );
  };

  const levelButtons = map(configuration.levels, renderLevelButton);
  const zoomOut = () => gauge.setZoom(gauge.zoomIndex - 1);
  const zoomIn = () => gauge.setZoom(gauge.zoomIndex + 1);
  const renderZoomButton = ({ denominator, label }: CutZoom, index: number) => {
    const chooseZoom = () => gauge.setZoom(index);
    const zoomButtonClassName = lab.toggle({ active: index === gauge.zoomIndex, outlined: true });
    return (
      <button
        key={denominator}
        type={BUTTON_TYPE}
        aria-pressed={index === gauge.zoomIndex}
        onClick={chooseZoom}
        className={zoomButtonClassName}
      >
        {label}
      </button>
    );
  };
  const zoomButtons = map(configuration.zooms, renderZoomButton);
  const gaugeView = { level: gauge.levelPosition, top: gauge.top, picked: gauge.picked };
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.levelsLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={cut.row()}>{levelButtons}</div>
      </LabelledRow>
      <GaugeButtons gauge={gauge} configuration={configuration} zoomOut={zoomOut} zoomIn={zoomIn} />
      <LabelledRow
        className={LAB_STACKS.regular}
        label={configuration.zoomLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <div className={cut.row()}>{zoomButtons}</div>
      </LabelledRow>

      <CutGauge3D
        specification={gauge.specification}
        view={gaugeView}
        hint={configuration.stageHint}
        caption={fill(configuration.levelCaption, { level: gauge.levelText })}
        tag={tag}
        onPick={gauge.pick}
      />

      <div className={cut.panel()}>
        <GaugeNotes gauge={gauge} configuration={configuration} tag={tag} isWet={isWet} />
      </div>
    </LabCard>
  );
}
