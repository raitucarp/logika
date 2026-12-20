"use client";

import React, { useMemo, useState } from "react";
import { clamp, filter, find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PairingDrawer } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PairingDrawerGrid } from "./PairingDrawerGrid";
import { PairingTesterReadout } from "./PairingTesterReadout";
import { fill } from "./inverse-math-text";
import { codeBy, keyOf, testRule } from "./pairing-math";
import { LAB_LOOKS, LAB_TONES, RANGE_TYPE } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { pairing } from "./PairingLabs.styles";
import type { PairingRule } from "@/data/schema/pairing-lab-tester";
import type { PairingTesterCardProps, SetFunction, SizeSliderProps } from "./pairing-tester-card-types";

function SizeSlider({ label, range, value, onChange }: SizeSliderProps) {
  const changeValue = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) =>
    onChange(clamp(Number(target.value), range.min, range.max));
  return (
    <label className={pairing.sliderRow()}>
      <span className={lab.label()}>{label}</span>
      <input
        type={RANGE_TYPE}
        min={range.min}
        max={range.max}
        value={value}
        onChange={changeValue}
        className={pairing.slider()}
      />
      <span className={pairing.value()}>{value}</span>
    </label>
  );
}

const whenDrawerCodeOfFocus = () => "focus" as const;
const whenInCrowded = () => "clash" as const;
const otherwiseIdle = () => "idle" as const;

/** Lab 2 · the rule tester: a code rule is tried on a cabinet; two drawers with one code break it, as a pairing function must be injective. */
export function PairingTesterCard({ configuration, names }: PairingTesterCardProps) {
  const [ruleId, setRuleId] = useState(configuration.rules[0]?.id ?? "");
  const [rows, setRows] = useState(configuration.rows.start);
  const [columns, setColumns] = useState(configuration.columns.start);
  const [focus, setFocus] = useState<number | null>(null);
  const rule = find(configuration.rules, { id: ruleId }) ?? configuration.rules[0];
  const kind = rule?.kind ?? "zigzag";
  const report = useMemo(() => testRule(kind, rows, columns), [kind, rows, columns]);
  const pairOf = ({ first, second }: PairingDrawer) => fill(names.pairTemplate, { n: first, m: second });
  const holders = focus === null ? [] : filter(report.coded, { code: focus });

  const choose = (id: string) => {
    setRuleId(id);
    setFocus(null);
  };
  const resize = (set: SetFunction) => (nextSize: number) => {
    set(nextSize);
    setFocus(null);
  };
  const toneOf = (drawer: PairingDrawer) => {
    const isDrawerCodeOfFocus = (drawerCode: number) => drawerCode === focus;
    const isInCrowded = () => report.crowded.has(keyOf(drawer));
    return match(codeBy(kind, drawer))
      .when(isDrawerCodeOfFocus, whenDrawerCodeOfFocus)
      .when(isInCrowded, whenInCrowded)
      .otherwise(otherwiseIdle);
  };
  const renderRuleButton = ({ id, label }: PairingRule) => {
    const chooseRule = () => choose(id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRule} className={lab.toggle({ active: id === rule?.id })}>
        <RichMathText text={label} />
      </button>
    );
  };

  const ruleButtons = map(configuration.rules, renderRuleButton);
  const ruleNote = rule ? (
    <div className={pairing.ruleNote()}>
      <FormulaBox className={pairing.texBox()} tex={rule.tex} />
      <RichLine text={rule.note} />
    </div>
  ) : null;
  const drawerLabel = (drawer: PairingDrawer) => String(codeBy(kind, drawer));
  const toggleFocus = (drawer: PairingDrawer) => {
    const updateFocus = (current: number | null) => (current === codeBy(kind, drawer) ? null : codeBy(kind, drawer));
    return setFocus(updateFocus);
  };
  const focusText =
    focus === null ? "" : fill(configuration.focusLine, { code: focus, list: map(holders, pairOf).join(", ") });
  const focusLine = focus !== null ? <RichLine className={pairing.note()} text={focusText} /> : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={pairing.row()} label={configuration.rulesLabel}>
        {ruleButtons}
      </LabelledRow>
      {ruleNote}

      <div className={pairing.layout()}>
        <div className={pairing.panel()}>
          <SizeSlider
            label={configuration.rowsLabel}
            range={configuration.rows}
            value={rows}
            onChange={resize(setRows)}
          />
          <SizeSlider
            label={configuration.columnsLabel}
            range={configuration.columns}
            value={columns}
            onChange={resize(setColumns)}
          />
          <PairingDrawerGrid
            rows={rows}
            columns={columns}
            names={names}
            toneOf={toneOf}
            labelOf={drawerLabel}
            onPick={toggleFocus}
          />
          <p className={LAB_LOOKS.centredLabel}>{configuration.focusHint}</p>
          {focusLine}
        </div>
        <PairingTesterReadout
          configuration={configuration}
          rule={rule}
          report={report}
          rows={rows}
          columns={columns}
          pairOf={pairOf}
        />
      </div>
    </LabCard>
  );
}
