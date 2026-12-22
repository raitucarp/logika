"use client";

import React from "react";
import { PiEraserBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RedConverterConfiguration, RedNames, RedSetPreset } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { LabelledRow } from "./LabelledRow";
import { RedCannonRow } from "./RedCannonRow";
import { RedConverterReadout } from "./RedConverterReadout";
import { useRedConverter } from "./use-red-converter";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

interface ModeTabsProps {
  readonly showSets: () => void;
  readonly isSetMode: boolean;
  readonly configuration: RedConverterConfiguration;
  readonly showPatterns: () => void;
}

/** From a set to its pattern, or back. */
function ModeTabs({ showSets, isSetMode, configuration, showPatterns }: ModeTabsProps) {
  return (
    <div className={red.row()}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={showSets} className={lab.segmentItem({ active: isSetMode })}>
          {configuration.setModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showPatterns} className={lab.segmentItem({ active: !isSetMode })}>
          {configuration.patternModeLabel}
        </button>
      </div>
    </div>
  );
}

interface RedConverterCardProps {
  readonly configuration: RedConverterConfiguration;
  readonly names: RedNames;
}

/**
 * Lab 1 · Iman's firing sheet. Set → pattern: a set Z ⊆ ℤ⁺ is played on the cannons, cannon n fires iff
 * n ∈ Z, which is f(Z). Pattern → set: a pattern s is read back into Z = {n : s(n) = 1}, and f(Z) = s.
 */
export function RedConverterCard({ configuration, names }: RedConverterCardProps) {
  const conversion = useRedConverter(configuration, names);
  const { state } = conversion;
  const isSetMode = state.mode === "set";

  const showSets = () => conversion.setMode("set");
  const showPatterns = () => conversion.setMode("pattern");
  const modeTex = isSetMode ? names.mapTex : names.inverseTex;
  const presetsLabel = isSetMode ? configuration.setsLabel : configuration.patternsLabel;
  const renderPresetButton = ({ id, label }: RedSetPreset) => {
    const choosePreset = () => conversion.choose(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={choosePreset}
        className={lab.toggle({ active: conversion.preset?.id === id })}
      >
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = map(conversion.presets, renderPresetButton);
  const isInspectOn = state.inspect !== null && conversion.bits[state.inspect - 1] === 1;
  const customTagClassName = lab.toggle({ active: state.custom !== null, outlined: true, className: "cursor-default" });
  const isCustom = state.custom !== null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <ModeTabs showSets={showSets} isSetMode={isSetMode} configuration={configuration} showPatterns={showPatterns} />
      <FormulaBox className={red.texBox()} tex={modeTex} />

      <LabelledRow className={red.row()} label={presetsLabel}>
        {presetButtons}
        <span className={customTagClassName}>{configuration.customLabel}</span>
        <LabAction icon={PiEraserBold} label={configuration.clearLabel} onClick={conversion.clear} />
      </LabelledRow>

      <RedCannonRow
        bits={conversion.bits}
        cannonWord={names.cannonWord}
        picked={state.inspect}
        onPick={conversion.toggle}
      />
      <p className={LAB_LOOKS.centredLabel}>{configuration.toggleHint}</p>

      <RedConverterReadout
        configuration={configuration}
        mode={state.mode}
        preset={conversion.preset}
        isCustom={isCustom}
        tex={conversion.tex}
        bits={conversion.bits}
        isFiniteSet={conversion.finite}
        inspect={state.inspect}
        isInspectOn={isInspectOn}
      />
    </LabCard>
  );
}
