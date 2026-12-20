"use client";

import { find, map } from "lodash-es";
import type {
  FunctionKindBenchConfiguration,
  FunctionKindMember,
  FunctionKindVerdictCopy,
  FunctionKindBenchPreset,
} from "@/data/schema/function-kinds-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FunctionKindLampPanel } from "./FunctionKindLampPanel";
import { classify, fill, rangeOf, setTex } from "./function-kind-kind-math";
import { useFunctionKindBench } from "./use-function-kind-bench";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { functionKind } from "./FunctionKindsLabs.styles";
import { MaterialBoard } from "./function-kind-bench-card-parts";

interface FunctionKindBenchCardProps {
  readonly configuration: FunctionKindBenchConfiguration;
  readonly dancers: FunctionKindMember[];
  readonly rugs: FunctionKindMember[];
  readonly verdictCopy: FunctionKindVerdictCopy;
  /** KaTeX names of the domain and codomain. */
  readonly sets: { domain: string; codomain: string };
}

/** Lab 1: draw a function from dancers to mats and watch the three lamps; roll up the empty mats to change only B. */
export function FunctionKindBenchCard({ configuration, dancers, rugs, verdictCopy, sets }: FunctionKindBenchCardProps) {
  const bench = useFunctionKindBench({ dancers, places: rugs }, configuration.presets);
  const { state } = bench;
  const range = rangeOf(state.dancers, state.places, state.assignment);
  const shown = state.isRolled ? range : state.places;
  const verdict = classify(state.dancers, shown, state.assignment);

  const preset = find(configuration.presets, { id: state.presetId ?? "" });
  const functionLetter = preset?.functionLetter ?? configuration.freeLetter;
  const letterSlots = { f: functionLetter };
  const writeDancerValue = (dancer: string) => `${functionLetter}(${dancer}) = ${state.assignment[dancer]}`;
  const valuesTex = map(state.dancers, writeDancerValue).join(",\\; ");
  const renderPresetButton = ({ id, label }: FunctionKindBenchPreset) => {
    const loadThisPreset = () => bench.loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: state.presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const renderCodomainTab = (isRolled: boolean) => {
    const switchCodomain = () => bench.setRolled(isRolled);
    const codomainLabel = isRolled ? configuration.rangeCodomainLabel : configuration.fullCodomainLabel;
    return (
      <button
        key={String(isRolled)}
        type={BUTTON_TYPE}
        onClick={switchCodomain}
        className={lab.segmentItem({ active: state.isRolled === isRolled })}
      >
        <RichMathText text={codomainLabel} />
      </button>
    );
  };

  const codomainTabs = map([false, true], renderCodomainTab);
  const functionTex = fill(state.isRolled ? configuration.rangeFunctionTex : configuration.functionTex, letterSlots);
  const rangeNote = state.isRolled ? <RichLine className={prop.note()} text={configuration.rangeNote} /> : null;
  const setsTex = `${sets.domain} = ${setTex(state.dancers)},\\quad ${sets.codomain} = ${setTex(state.places)}`;
  const rangeTex = `${fill(configuration.rangeTex, letterSlots)} = ${setTex(range)}`;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <MaterialBoard
          state={state}
          range={range}
          rugs={rugs}
          configuration={configuration}
          dancers={dancers}
          bench={bench}
          shown={shown}
          verdict={verdict}
        />

        <div className={prop.panel()}>
          <LabelledRow className={prop.row()} label={configuration.codomainModeLabel}>
            <div className={lab.segment()}>{codomainTabs}</div>
          </LabelledRow>
          <div className={functionKind.texBox()}>
            <FormulaBox tex={functionTex} />
            <FormulaBox tex={setsTex} />
            <FormulaBox tex={valuesTex} />
            <FormulaBox tex={rangeTex} />
          </div>
          {rangeNote}
          <FunctionKindLampPanel
            verdict={verdict}
            copy={verdictCopy}
            dancers={dancers}
            rugs={rugs}
            letter={functionLetter}
          />
        </div>
      </div>
    </LabCard>
  );
}
