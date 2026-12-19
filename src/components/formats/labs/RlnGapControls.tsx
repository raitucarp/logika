"use client";

import React from "react";
import { Crosshair, RotateCcw, Sparkles } from "lucide-react";
import { map } from "lodash-es";
import type { RlnGapConfig } from "@/data/schema/real-line-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import type { useRlnGap } from "./use-rln-gap";
import { lab } from "./lab.styles";
import { rln } from "./RealLineLabs.styles";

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
  readonly config: RlnGapConfig;
  readonly gap: ReturnType<typeof useRlnGap>;
}

/** Fractions to start from, one press each. */
export function GapPresets({ config: { presets, presetsLabel }, gap: { choose, pText, qText, steps } }: GapControlsProps) {
  const presetButtons = map(presets, (preset) => {
    const { p, q } = preset;
    const fractionText = `${p}/${q}`;
    const presetText = q === 1 ? String(p) : fractionText;
    const isChosen = pText === String(p) && qText === String(q) && steps === 0;
    const presetClassName = lab.toggle({ active: isChosen, outlined: true });
    const choosePreset = () => choose(preset);
    return (
      <button key={fractionText} type={BUTTON_TYPE} onClick={choosePreset} className={presetClassName}>
        {presetText}
      </button>
    );
  });
  return (
    <div className={CLASS_NAMES.presets}>
      <span className={CLASS_NAMES.presetsLabel}>{presetsLabel}</span>
      <div className={rln.row()}>
        {presetButtons}
      </div>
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
      <input {...FRACTION_FIELD} value={typedText} onChange={handleChange} className={rln.entry()} />
    </label>
  );
}

/** A fraction of the reader's own, as numerator and denominator. */
export const GapFractionFields = ({ config: { pLabel, qLabel }, gap: { pText, qText, typeP, typeQ } }: GapControlsProps) => (
  <div className={rln.entryRow()}>
    <FractionField label={pLabel} typedText={pText} onType={typeP} />
    <FractionField label={qLabel} typedText={qText} onType={typeQ} />
  </div>
);

/** Shave the bound once more, zoom to it, or start over. */
export function GapActions({ config: { improveLabel, fitLabel, resetLabel }, gap: { step, canStep, fit, cand, reset } }: GapControlsProps) {
  const improveClassName = lab.toggle({ active: canStep });
  const isStepDisabled = !canStep;
  const isFitDisabled = !cand;
  return (
    <div className={rln.row()}>
      <button type={BUTTON_TYPE} onClick={step} disabled={isStepDisabled} className={improveClassName}>
        <Sparkles className={CLASS_NAMES.buttonIcon} />{improveLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={fit} disabled={isFitDisabled} className={CLASS_NAMES.plainButton}>
        <Crosshair className={CLASS_NAMES.buttonIcon} />{fitLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={reset} className={CLASS_NAMES.plainButton}>
        <RotateCcw className={CLASS_NAMES.buttonIcon} />{resetLabel}
      </button>
    </div>
  );
}

/** How far the ruler is zoomed, as a power of ten. */
export function GapZoom({ config: { zoomLabel, maxZoom }, gap: { zoom, setZoom } }: GapControlsProps) {
  const handleChange = ({ target }: InputChange) => setZoom(Number(target.value));
  const zoomFactor = `×${10 ** zoom}`;
  return (
    <label className={rln.sliderRow()}>
      <span className={lab.label()}>{zoomLabel}</span>
      <input {...ZOOM_SLIDER} max={maxZoom} value={zoom} onChange={handleChange} className={rln.slider()} />
      <span className={rln.value()}>{zoomFactor}</span>
    </label>
  );
}
