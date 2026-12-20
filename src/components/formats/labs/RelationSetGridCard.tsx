"use client";

import React, { useState } from "react";
import { filter, find, map, range, take } from "lodash-es";
import type { RelationSetGridConfiguration, RelationSetPreset } from "@/data/schema/relation-set-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { RelationSetPairGrid, type GridCell } from "./RelationSetPairGrid";
import { cellKey, fillTex, presetTest, relationKeys, sameRelation, setTex, toggleKey } from "./relation-set-math";
import { LabCard } from "./LabCard";
import { LAB_BADGES, LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { relationSet as otherRelationSet } from "./RelationSetLabs.styles";
import { type Mode, GridReadout, GridPresets } from "./RelationSetGridCard-parts";

const withinSize = (keys: string[], elementCount: number) => {
  const isWithinSize = (key: string) => Math.max(...map(key.split("-"), Number)) < elementCount;
  return filter(keys, isWithinSize);
};

interface RelationSetGridCardProps {
  readonly configuration: RelationSetGridConfiguration;
}

/** Experiment 1 · dye the cells of A × A by hand or by preset and read the relation as a set of pairs. */
export function RelationSetGridCard({ configuration }: RelationSetGridCardProps) {
  const [elementCount, setElementCount] = useState(Math.min(4, configuration.elements.length));
  const [mode, setMode] = useState<Mode>("less");
  const [custom, setCustom] = useState<string[]>([]);
  const [focus, setFocus] = useState<GridCell>(null);

  const labels = take(configuration.elements, elementCount);
  const isChosenPreset = ({ id }: RelationSetPreset) => id === mode;
  const preset = find(configuration.presets, isChosenPreset);
  const keys = preset ? relationKeys(elementCount, presetTest(preset.id)) : withinSize(custom, elementCount);
  const symbol = preset ? preset.symbolTex : configuration.customSymbolTex;
  const drawsSameRelation = ({ id }: RelationSetPreset) =>
    sameRelation(keys, relationKeys(elementCount, presetTest(id)));
  const matched = preset ? undefined : find(configuration.presets, drawsSameRelation);
  const isFocusInside = focus !== null && keys.includes(cellKey(focus.row, focus.column));
  const readoutTex = focus
    ? fillTex(isFocusInside ? configuration.inTemplate : configuration.outTemplate, {
        x: labels[focus.row],
        y: labels[focus.column],
        R: symbol,
      })
    : null;

  const toggle = (index: number, innerIndex: number) => {
    setCustom(toggleKey(keys, cellKey(index, innerIndex)));
    setMode("custom");
  };
  const clear = () => {
    setCustom([]);
    setMode("custom");
  };
  const renderSizeButton = (index: number) => {
    const chooseSize = () => setElementCount(index);
    const sizeButtonClassName = lab.toggle({ active: elementCount === index, shape: "circle" });
    return (
      <button key={index} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {index}
      </button>
    );
  };

  const sizeButtons = map(range(1, configuration.elements.length + 1), renderSizeButton);

  const chooseCustom = () => setMode("custom");
  const focusTone = isFocusInside ? "member" : "outsider";
  const readoutClassName = otherRelationSet.readout({ tone: readoutTex === null ? "idle" : focusTone });
  const readoutBody =
    readoutTex === null ? <RichMathText text={configuration.pickPrompt} /> : <MathTex tex={readoutTex} />;
  const ruleLine = preset ? <FormulaBox className={otherRelationSet.formula()} tex={preset.ruleTex} /> : null;
  const modeNote = preset ? preset.note : configuration.customNote;
  const matchLine = matched ? (
    <p className={otherRelationSet.match()}>
      {configuration.matchPrefix} <RichMathText text={matched.label} />
    </p>
  ) : null;
  const membersTex = `A = ${setTex(labels)}`;

  return (
    <LabCard tone={LAB_TONES.primary} heading={configuration}>
      <div className={otherRelationSet.controls()}>
        <LabelledRow className={otherRelationSet.controlGroup()} label={configuration.sizeLabel}>
          {sizeButtons}
        </LabelledRow>
        <span className={LAB_BADGES.selection}>
          <MathTex tex={membersTex} />
        </span>
      </div>

      <GridPresets
        configuration={configuration}
        setMode={setMode}
        mode={mode}
        chooseCustom={chooseCustom}
        clear={clear}
      />

      <div className={otherRelationSet.layout()}>
        <RelationSetPairGrid
          labels={labels}
          onKeys={keys}
          cornerLabel={configuration.cornerLabel}
          focus={focus}
          onFocus={setFocus}
          onToggle={toggle}
        />
        <div className={otherRelationSet.panel()}>
          <div className={readoutClassName}>{readoutBody}</div>
          {ruleLine}
          <RichLine className={otherRelationSet.note()} text={modeNote} />
          {matchLine}
        </div>
      </div>

      <GridReadout
        symbol={symbol}
        keys={keys}
        labels={labels}
        configuration={configuration}
        elementCount={elementCount}
      />
    </LabCard>
  );
}
