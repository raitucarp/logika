"use client";

import React, { useState } from "react";
import { filter, find, map, range, take } from "lodash-es";
import type { RelSetGridConfig } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RelSetPairGrid, type GridCell } from "./RelSetPairGrid";
import { cellKey, fillTex, presetTest, relationKeys, sameRelation, setTex, toggleKey } from "./relset-math";
import { LabCard } from "./LabCard";
import { LAB_BADGES, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { relSet as s } from "./RelSetLabs.styles";
import { type Mode, GridReadout, GridPresets } from "./RelSetGridCard-parts";

const withinSize = (keys: string[], n: number) => filter(keys, (k) => Math.max(...map(k.split("-"), Number)) < n);

/** Experiment 1 · dye the cells of A × A by hand or by preset and read the relation as a set of pairs. */
export function RelSetGridCard({ config }: { readonly config: RelSetGridConfig }) {
  const [n, setN] = useState(Math.min(4, config.elements.length));
  const [mode, setMode] = useState<Mode>("less");
  const [custom, setCustom] = useState<string[]>([]);
  const [focus, setFocus] = useState<GridCell>(null);

  const labels = take(config.elements, n);
  const preset = find(config.presets, ({ id }) => id === mode);
  const keys = preset ? relationKeys(n, presetTest(preset.id)) : withinSize(custom, n);
  const symbol = preset ? preset.symbolTex : config.customSymbolTex;
  const matched = preset ? undefined : find(config.presets, ({ id }) => sameRelation(keys, relationKeys(n, presetTest(id))));
  const isFocusInside = focus !== null && keys.includes(cellKey(focus.i, focus.j));
  const readoutTex = focus
    ? fillTex(isFocusInside ? config.inTemplate : config.outTemplate, { x: labels[focus.i], y: labels[focus.j], R: symbol })
    : null;

  const toggle = (i: number, j: number) => {
    setCustom(toggleKey(keys, cellKey(i, j)));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };

  const sizeButtons = map(range(1, config.elements.length + 1), (k) => {
    const chooseSize = () => setN(k);
    const sizeButtonClassName = lab.toggle({ active: n === k, shape: "circle" });
    return (
      <button key={k} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {k}
      </button>
    );
  });

  const chooseCustom = () => setMode("custom");
  const focusTone = isFocusInside ? "member" : "outsider";
  const readoutClassName = s.readout({ tone: readoutTex === null ? "idle" : focusTone });
  const readoutBody = readoutTex === null ? <RichMathText text={config.pickPrompt} /> : <MathTex tex={readoutTex} />;
  const ruleLine = preset ? <FormulaBox className={s.formula()} tex={preset.ruleTex} /> : null;
  const modeNote = preset ? preset.note : config.customNote;
  const matchLine = matched ? (
    <p className={s.match()}>
      {config.matchPrefix} <RichMathText text={matched.label} />
    </p>
  ) : null;
  const membersTex = `A = ${setTex(labels)}`;

  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <div className={s.controls()}>
        <LabelledRow className={s.controlGroup()} label={config.sizeLabel}>
          {sizeButtons}
        </LabelledRow>
        <span className={LAB_BADGES.selection}>
          <MathTex tex={membersTex} />
        </span>
      </div>

      <GridPresets config={config} setMode={setMode} mode={mode} chooseCustom={chooseCustom} clear={clear} />

      <div className={s.layout()}>
        <RelSetPairGrid labels={labels} onKeys={keys} cornerLabel={config.cornerLabel} focus={focus} onFocus={setFocus} onToggle={toggle} />
        <div className={s.panel()}>
          <div className={readoutClassName}>{readoutBody}</div>
          {ruleLine}
          <RichLine className={s.note()} text={modeNote} />
          {matchLine}
        </div>
      </div>

      <GridReadout symbol={symbol} keys={keys} labels={labels} config={config} n={n} />
    </LabCard>
  );
}
