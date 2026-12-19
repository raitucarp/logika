"use client";

import React, { useMemo, useState } from "react";
import { clamp, filter, find, map } from "lodash-es";
import { match } from "ts-pattern";
import type { PaiDrawer, PaiNames, PaiRange, PaiTesterConfig } from "@/data/schema/pairing-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PaiDrawerGrid } from "./PaiDrawerGrid";
import { PaiTesterReadout } from "./PaiTesterReadout";
import { fill } from "./inv-math";
import { codeBy, keyOf, testRule } from "./pai-math";
import { lab } from "./lab.styles";
import { pai } from "./PairingLabs.styles";

function SizeSlider({ label, range, value, onChange }: { readonly label: string; readonly range: PaiRange; readonly value: number; readonly onChange: (v: number) => void }) {
  const changeValue = ({ target }: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => onChange(clamp(Number(target.value), range.min, range.max));
  return (
    <label className={pai.sliderRow()}>
      <span className={lab.label()}>{label}</span>
      <input type="range" min={range.min} max={range.max} value={value} onChange={changeValue} className={pai.slider()} />
      <span className={pai.value()}>{value}</span>
    </label>
  );
}

/** Lab 2 · the rule tester: a code rule is tried on a cabinet; two drawers with one code break it, as a pairing function must be injective. */
export function PaiTesterCard({ config, names }: { readonly config: PaiTesterConfig; readonly names: PaiNames }) {
  const [ruleId, setRuleId] = useState(config.rules[0]?.id ?? "");
  const [rows, setRows] = useState(config.rows.start);
  const [cols, setCols] = useState(config.cols.start);
  const [focus, setFocus] = useState<number | null>(null);
  const rule = find(config.rules, { id: ruleId }) ?? config.rules[0];
  const kind = rule?.kind ?? "zigzag";
  const report = useMemo(() => testRule(kind, rows, cols), [kind, rows, cols]);
  const pairOf = ({ n, m }: PaiDrawer) => fill(names.pairTemplate, { n, m });
  const holders = focus === null ? [] : filter(report.coded, { code: focus });

  const choose = (id: string) => {
    setRuleId(id);
    setFocus(null);
  };
  const resize = (set: (v: number) => void) => (v: number) => {
    set(v);
    setFocus(null);
  };
  const toneOf = (p: PaiDrawer) =>
    match(codeBy(kind, p))
      .when((c) => c === focus, () => "focus" as const)
      .when(() => report.crowded.has(keyOf(p)), () => "clash" as const)
      .otherwise(() => "idle" as const);

  const ruleButtons = map(config.rules, ({ id, label }) => {
    const chooseRule = () => choose(id);
    return (
      <button key={id} type="button" onClick={chooseRule} className={lab.toggle({ active: id === rule?.id })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const ruleNote = rule ? (
    <div className={pai.ruleNote()}>
      <div className={pai.texBox()}><MathTex tex={rule.tex} /></div>
      <p><RichMathText text={rule.note} /></p>
    </div>
  ) : null;
  const drawerLabel = (p: PaiDrawer) => String(codeBy(kind, p));
  const toggleFocus = (p: PaiDrawer) => setFocus((f) => (f === codeBy(kind, p) ? null : codeBy(kind, p)));
  const focusLine = focus !== null ? <p className={pai.note()}><RichMathText text={fill(config.focusLine, { code: focus, list: map(holders, pairOf).join(", ") })} /></p> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={pai.row()}>
        <span className={lab.label()}>{config.rulesLabel}</span>
        {ruleButtons}
      </div>
      {ruleNote}

      <div className={pai.layout()}>
        <div className={pai.panel()}>
          <SizeSlider label={config.rowsLabel} range={config.rows} value={rows} onChange={resize(setRows)} />
          <SizeSlider label={config.colsLabel} range={config.cols} value={cols} onChange={resize(setCols)} />
          <PaiDrawerGrid
            rows={rows}
            cols={cols}
            names={names}
            toneOf={toneOf}
            labelOf={drawerLabel}
            onPick={toggleFocus}
          />
          <p className={lab.label({ className: "text-center" })}>{config.focusHint}</p>
          {focusLine}
        </div>
        <PaiTesterReadout config={config} rule={rule} report={report} rows={rows} cols={cols} pairOf={pairOf} />
      </div>
    </section>
  );
}
