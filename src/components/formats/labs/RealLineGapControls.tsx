"use client";

import React from "react";
import { PiCrosshairBold, PiArrowCounterClockwiseBold, PiSparkleBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RealLineGapConfiguration, RealLineFraction } from "@/data/schema/real-line-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { useRealLineGap } from "./use-real-line-gap";
import { lab } from "./lab.styles";
import { realLine } from "./RealLineLabs.styles";

const CLASS_NAMES = {
  presets: "space-y-2",
  presetsLabel: lab.label({ size: "xs", caps: true }),
  field: "inline-flex items-center gap-2",
  plainButton: lab.toggle({ outlined: true }),
  buttonIcon: "mr-1 inline h-3.5 w-3.5",
} as const;
const FRACTION_FIELD = { type: "text", inputMode: "numeric" } as const;
const ZOOM_SLIDER = { type: "range", min: 0 } as const;

type InputChange = React.ChangeEvent<HTMLInputElement, HTMLInputElement>;

interface GapControlsProps {
  readonly configuration: RealLineGapConfiguration;
  readonly gap: ReturnType<typeof useRealLineGap>;
}

/** Fractions to start from, one press each. */
export function GapPresets({
  configuration: { presets, presetsLabel },
  gap: { choose, numeratorText, denominatorText, steps },
}: GapControlsProps) {
  const renderPresetButton = (preset: RealLineFraction) => {
    const { numerator, denominator } = preset;
    const fractionText = `${numerator}/${denominator}`;
    const presetText = denominator === 1 ? String(numerator) : fractionText;
    const isChosen = numeratorText === String(numerator) && denominatorText === String(denominator) && steps === 0;
    const presetClassName = lab.toggle({ active: isChosen, outlined: true });
    const choosePreset = () => choose(preset);
    return (
      <button key={fractionText} type={BUTTON_TYPE} onClick={choosePreset} className={presetClassName}>
        {presetText}
      </button>
    );
  };
  const presetButtons = map(presets, renderPresetButton);
  return (
    <div className={CLASS_NAMES.presets}>
      <span className={CLASS_NAMES.presetsLabel}>{presetsLabel}</span>
      <div className={realLine.row()}>{presetButtons}</div>
    </div>
  );
}

interface FractionFieldProps {
  readonly label: string;
  readonly typedText: string;
  readonly onType: (typedText: string) => void;
}

function FractionField({ label, typedText, onType }: FractionFieldProps) {
  const handleChange = ({ target }: InputChange) => onType(target.value);
  return (
    <label className={CLASS_NAMES.field}>
      <span className={lab.label()}>{label}</span>
      <input {...FRACTION_FIELD} value={typedText} onChange={handleChange} className={realLine.entry()} />
    </label>
  );
}

/** A fraction of the reader's own, as numerator and denominator. */
export const GapFractionFields = ({
  configuration: { numeratorLabel, denominatorLabel },
  gap: { numeratorText, denominatorText, typeNumerator, typeDenominator },
}: GapControlsProps) => (
  <div className={realLine.entryRow()}>
    <FractionField label={numeratorLabel} typedText={numeratorText} onType={typeNumerator} />
    <FractionField label={denominatorLabel} typedText={denominatorText} onType={typeDenominator} />
  </div>
);

/** Shave the bound once more, zoom to it, or start over. */
export function GapActions({
  configuration: { improveLabel, fitLabel, resetLabel },
  gap: { step, canStep, fit, candidate, reset },
}: GapControlsProps) {
  const improveClassName = lab.toggle({ active: canStep });
  const isStepDisabled = !canStep;
  const isFitDisabled = !candidate;
  return (
    <div className={realLine.row()}>
      <button type={BUTTON_TYPE} onClick={step} disabled={isStepDisabled} className={improveClassName}>
        <PiSparkleBold className={CLASS_NAMES.buttonIcon} />
        {improveLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={fit} disabled={isFitDisabled} className={CLASS_NAMES.plainButton}>
        <PiCrosshairBold className={CLASS_NAMES.buttonIcon} />
        {fitLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={reset} className={CLASS_NAMES.plainButton}>
        <PiArrowCounterClockwiseBold className={CLASS_NAMES.buttonIcon} />
        {resetLabel}
      </button>
    </div>
  );
}

/** How far the ruler is zoomed, as a power of ten. */
export function GapZoom({ configuration: { zoomLabel, maxZoom }, gap: { zoom, setZoom } }: GapControlsProps) {
  const handleChange = ({ target }: InputChange) => setZoom(Number(target.value));
  const zoomFactor = `×${10 ** zoom}`;
  return (
    <label className={realLine.sliderRow()}>
      <span className={lab.label()}>{zoomLabel}</span>
      <input {...ZOOM_SLIDER} max={maxZoom} value={zoom} onChange={handleChange} className={realLine.slider()} />
      <span className={realLine.value()}>{zoomFactor}</span>
    </label>
  );
}
