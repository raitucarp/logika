"use client";

import React from "react";
import { Eraser } from "lucide-react";
import { map } from "lodash-es";
import type { RedConverterConfig, RedNames } from "@/data/schema/reduction-lab";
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
  readonly config: RedConverterConfig;
  readonly showPatterns: () => void;
}

/** From a set to its pattern, or back. */
function ModeTabs({ showSets, isSetMode, config, showPatterns }: ModeTabsProps) {
  return (
    <div className={red.row()}>
      <div className={lab.segment()}>
        <button type={BUTTON_TYPE} onClick={showSets} className={lab.segmentItem({ active: isSetMode })}>
          {config.setModeLabel}
        </button>
        <button type={BUTTON_TYPE} onClick={showPatterns} className={lab.segmentItem({ active: !isSetMode })}>
          {config.patternModeLabel}
        </button>
      </div>
    </div>
  );
}

/**
 * Lab 1 · Iman's firing sheet. Set → pattern: a set Z ⊆ ℤ⁺ is played on the cannons, cannon n fires iff
 * n ∈ Z, which is f(Z). Pattern → set: a pattern s is read back into Z = {n : s(n) = 1}, and f(Z) = s.
 */
export function RedConverterCard({ config, names }: { readonly config: RedConverterConfig; readonly names: RedNames }) {
  const conv = useRedConverter(config, names);
  const { state } = conv;
  const isSetMode = state.mode === "set";

  const showSets = () => conv.setMode("set");
  const showPatterns = () => conv.setMode("pattern");
  const modeTex = isSetMode ? names.fTex : names.inverseTex;
  const presetsLabel = isSetMode ? config.setsLabel : config.patternsLabel;
  const presetButtons = map(conv.presets, ({ id, label }) => {
    const choosePreset = () => conv.choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={choosePreset} className={lab.toggle({ active: conv.preset?.id === id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const isInspectOn = state.inspect !== null && conv.bits[state.inspect - 1] === 1;
  const customTagClassName = lab.toggle({ active: state.custom !== null, outlined: true, className: "cursor-default" });
  const isCustom = state.custom !== null;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <ModeTabs showSets={showSets} isSetMode={isSetMode} config={config} showPatterns={showPatterns} />
      <FormulaBox className={red.texBox()} tex={modeTex} />

      <LabelledRow className={red.row()} label={presetsLabel}>
        {presetButtons}
        <span className={customTagClassName}>{config.customLabel}</span>
        <LabAction icon={Eraser} label={config.clearLabel} onClick={conv.clear} />
      </LabelledRow>

      <RedCannonRow bits={conv.bits} cannonWord={names.cannonWord} picked={state.inspect} onPick={conv.toggle} />
      <p className={LAB_LOOKS.centredLabel}>{config.toggleHint}</p>

      <RedConverterReadout
        config={config}
        mode={state.mode}
        preset={conv.preset}
        isCustom={isCustom}
        tex={conv.tex}
        bits={conv.bits}
        isFiniteSet={conv.finite}
        inspect={state.inspect}
        isInspectOn={isInspectOn}
      />
    </LabCard>
  );
}
