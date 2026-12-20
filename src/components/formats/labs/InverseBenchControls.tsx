"use client";

import React from "react";
import { map } from "lodash-es";
import type { InverseBenchConfiguration, InverseBenchPreset } from "@/data/schema/inverses-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import type { useInverseBench } from "./use-inverse-bench";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { inverse } from "./InversesLabs.styles";

const BUILD_BUTTON_CLASS_NAME = lab.toggle({
  shape: "pill",
  outlined: true,
  className: "disabled:cursor-not-allowed disabled:opacity-40",
});
const CLEAR_BUTTON_CLASS_NAME = lab.toggle({ shape: "pill", outlined: true });
const FALLBACK_CLASS_NAME = "space-y-2";
const FALLBACK_ROW_CLASS_NAME = prop.row({ tight: true });

export type InverseBench = ReturnType<typeof useInverseBench>;

interface BenchControlsProps {
  readonly configuration: InverseBenchConfiguration;
  readonly bench: InverseBench;
}

/** The tables to start from, and what the chosen one shows. */
export function BenchPresets({
  configuration: { presets, presetsLabel },
  bench: { state, preset, loadPreset },
}: BenchControlsProps) {
  const renderPresetButton = ({ id, label }: InverseBenchPreset) => {
    const isChosen = state.presetId === id;
    const presetClassName = lab.toggle({ active: isChosen, shape: "pill" });
    const loadThisPreset = () => loadPreset(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetClassName}>
        {label}
      </button>
    );
  };
  const presetButtons = map(presets, renderPresetButton);
  return (
    <>
      <LabelledRow className={prop.row()} label={presetsLabel}>
        {presetButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={preset.note} />
    </>
  );
}

interface BuildButtonsProps extends BenchControlsProps {
  readonly hasLeft: boolean;
  readonly hasRight: boolean;
}

/** Build an inverse the way its proof does, or wipe the arrows drawn back. */
export function BuildButtons({
  configuration,
  bench: { buildLeft, buildRight, clear },
  hasLeft,
  hasRight,
}: BuildButtonsProps) {
  const { leftProofLabel, rightProofLabel, clearLabel } = configuration;
  const buildLeftInverse = () => buildLeft();
  const isLeftDisabled = !hasLeft;
  const isRightDisabled = !hasRight;
  return (
    <div className={inverse.buttons()}>
      <button
        type={BUTTON_TYPE}
        onClick={buildLeftInverse}
        disabled={isLeftDisabled}
        className={BUILD_BUTTON_CLASS_NAME}
      >
        {leftProofLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={buildRight} disabled={isRightDisabled} className={BUILD_BUTTON_CLASS_NAME}>
        {rightProofLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={clear} className={CLEAR_BUTTON_CLASS_NAME}>
        {clearLabel}
      </button>
    </div>
  );
}

interface FallbackPanelProps extends BenchControlsProps {
  readonly isShown: boolean;
  /** The spellings no sign reaches, by name. */
  readonly gapNames: string;
}

/** Where the left inverse sends spellings no sign reaches: any sign will do. */
export function FallbackPanel({
  configuration: { defaultLabel, defaultNote },
  bench: { state, map: otherMap, buildLeft },
  isShown,
  gapNames,
}: FallbackPanelProps) {
  if (!isShown) return null;
  const note = fill(defaultNote, { list: gapNames });
  const renderFallbackButton = (sign: string) => {
    const isChosen = state.fallback === sign;
    const signClassName = lab.memberToggle({ active: isChosen, fill: "secondary", shape: "letter" });
    const buildWithFallback = () => buildLeft(sign);
    return (
      <button key={sign} type={BUTTON_TYPE} onClick={buildWithFallback} className={signClassName}>
        {sign}
      </button>
    );
  };
  const fallbackButtons = map(otherMap.signs, renderFallbackButton);
  return (
    <div className={FALLBACK_CLASS_NAME}>
      <LabelledRow className={FALLBACK_ROW_CLASS_NAME} label={defaultLabel}>
        {fallbackButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={note} />
    </div>
  );
}

interface ChoiceNoteProps {
  readonly isShown: boolean;
  readonly noteTemplate: string;
  /** The spellings several signs share, by name. */
  readonly clashNames: string;
}

/** The right inverse must choose one sign wherever several share a spelling. */
export function ChoiceNote({ isShown, noteTemplate, clashNames }: ChoiceNoteProps) {
  if (!isShown) return null;
  const note = fill(noteTemplate, { list: clashNames });
  return <RichLine className={prop.note()} text={note} />;
}
