"use client";

import React from "react";
import { difference, filter, find, includes, map } from "lodash-es";
import type { FnkBenchConfig, FnkMember, FnkVerdictCopy } from "@/data/schema/function-kinds-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { FnkArrowDiagram } from "./FnkArrowDiagram";
import { FnkLampPanel } from "./FnkLampPanel";
import { classify, fill, nameOf, rangeOf, setTex, type KindVerdict } from "./fnk-kind-math";
import { useFnkBench, type BenchState } from "./use-fnk-bench";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { fnk } from "./FunctionKindsLabs.styles";

interface FnkBenchCardProps {
  readonly config: FnkBenchConfig;
  readonly dancers: FnkMember[];
  readonly mats: FnkMember[];
  readonly verdictCopy: FnkVerdictCopy;
  /** KaTeX names of the domain and codomain. */
  readonly sets: { domain: string; codomain: string };
}

interface MatBoardProps {
  readonly state: BenchState;
  readonly range: string[];
  readonly mats: FnkMember[];
  readonly config: FnkBenchConfig;
  readonly dancers: FnkMember[];
  readonly bench: ReturnType<typeof useFnkBench>;
  readonly shown: string[];
  readonly verdict: KindVerdict;
}

/** The number of dancers, and the arrows from dancers to mats. */
function MatBoard({ state, range, mats, config, dancers, bench, shown, verdict }: MatBoardProps) {
  const pick = (ids: string[], pool: FnkMember[]) => filter(pool, ({ id }) => includes(ids, id));
  const order = (ids: string[], pool: FnkMember[]) => map(ids, (id) => find(pool, { id }) ?? { id, name: id });
  const stepper = (label: string, onClick: () => void, isDisabled: boolean) => (
    <button type={BUTTON_TYPE} onClick={onClick} disabled={isDisabled} className={fnk.stepper()}>
      {label}
    </button>
  );
  const rolledMats = state.isRolled ? pick(difference(state.mats, range), mats) : [];
  const graphHint = state.selected ? fill(config.selectedTemplate, { name: nameOf(dancers, state.selected) }) : config.pickHint;
  return (
    <div className={prop.panel()}>
      <LabelledRow className={fnk.sizeRow()} label={config.sizeLabel}>
        {stepper(config.removeDancerLabel, bench.removeDancer, state.dancers.length <= 1)}
        {stepper(config.addDancerLabel, bench.addDancer, !bench.canAddDancer)}
        {stepper(config.removeMatLabel, bench.removeMat, state.isRolled || state.mats.length <= 1)}
        {stepper(config.addMatLabel, bench.addMat, !bench.canAddMat)}
      </LabelledRow>
      <div className={prop.graphFrame()}>
        <FnkArrowDiagram
          dancers={order(state.dancers, dancers)}
          mats={order(shown, mats)}
          rolled={rolledMats}
          f={state.f}
          verdict={verdict}
          domainLabel={config.domainLabel}
          codomainLabel={config.codomainLabel}
          selected={state.selected}
          onDancer={bench.clickDancer}
          onMat={bench.clickMat}
        />
        <p className={prop.graphHint()}>{graphHint}</p>
      </div>
    </div>
  );
}

/** Lab 1: draw a function from dancers to mats and watch the three lamps; roll up the empty mats to change only B. */
export function FnkBenchCard({ config, dancers, mats, verdictCopy, sets }: FnkBenchCardProps) {
  const bench = useFnkBench({ dancers, mats }, config.presets);
  const { state } = bench;
  const range = rangeOf(state.dancers, state.mats, state.f);
  const shown = state.isRolled ? range : state.mats;
  const verdict = classify(state.dancers, shown, state.f);

  const preset = find(config.presets, { id: state.presetId ?? "" });
  const letter = { f: preset?.fn ?? config.freeLetter };
  const valuesTex = map(state.dancers, (d) => `${letter.f}(${d}) = ${state.f[d]}`).join(",\\; ");

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => bench.loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: state.presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;

  const codomainTabs = map([false, true], (isRolled) => {
    const switchCodomain = () => bench.setRolled(isRolled);
    const codomainLabel = isRolled ? config.rangeCodomainLabel : config.fullCodomainLabel;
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
  });
  const functionTex = fill(state.isRolled ? config.rangeFunctionTex : config.functionTex, letter);
  const rangeNote = state.isRolled ? <RichLine className={prop.note()} text={config.rangeNote} /> : null;
  const setsTex = `${sets.domain} = ${setTex(state.dancers)},\\quad ${sets.codomain} = ${setTex(state.mats)}`;
  const rangeTex = `${fill(config.rangeTex, letter)} = ${setTex(range)}`;
  return (
    <LabCard tone={LAB_TONES.secondary} heading={config}>
      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <MatBoard state={state} range={range} mats={mats} config={config} dancers={dancers} bench={bench} shown={shown} verdict={verdict} />

        <div className={prop.panel()}>
          <LabelledRow className={prop.row()} label={config.codomainModeLabel}>
            <div className={lab.segment()}>{codomainTabs}</div>
          </LabelledRow>
          <div className={fnk.texBox()}>
            <FormulaBox tex={functionTex} />
            <FormulaBox tex={setsTex} />
            <FormulaBox tex={valuesTex} />
            <FormulaBox tex={rangeTex} />
          </div>
          {rangeNote}
          <FnkLampPanel verdict={verdict} copy={verdictCopy} dancers={dancers} mats={mats} letter={letter.f} />
        </div>
      </div>
    </LabCard>
  );
}
