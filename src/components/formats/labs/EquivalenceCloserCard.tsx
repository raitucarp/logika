"use client";

import React from "react";
import { find, map, size } from "lodash-es";
import type {
  EquivalenceClassCopy,
  EquivalenceCloserConfiguration,
  EquivalenceGraphCopy,
  EquivalenceHouse,
  EquivalencePropertyCopy,
  EquivalencePreset,
} from "@/data/schema/equivalence-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EquivalenceClassList } from "./EquivalenceClassList";
import { useEquivalenceCloser } from "./use-equivalence-closer";
import { LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";
import { LabScoreHeader } from "./LabScoreHeader";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";
import { ClosureChecks, KinBoard } from "./EquivalenceCloserCard-parts";

interface EquivalenceCloserCardProps {
  readonly configuration: EquivalenceCloserConfiguration;
  readonly houses: EquivalenceHouse[];
  readonly properties: EquivalencePropertyCopy[];
  readonly graph: EquivalenceGraphCopy;
  readonly classCopy: EquivalenceClassCopy;
}

/** Lab 1: draw kin links between houses, let the lab close them, and watch the kin groups appear. */
export function EquivalenceCloserCard({
  configuration,
  houses,
  properties,
  graph,
  classCopy,
}: EquivalenceCloserCardProps) {
  const {
    relation,
    selected,
    presetId,
    focused,
    setFocused,
    added,
    report,
    isEquivalence,
    classes,
    focus,
    apply,
    loadPreset,
    clear,
    draw,
    domain,
  } = useEquivalenceCloser(configuration, houses);
  const preset = find(configuration.presets, { id: presetId ?? "" });
  const renderPresetButton = ({ id, label }: EquivalencePreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={equivalence.note()} text={preset.note} /> : null;

  return (
    <section className={LAB_LOOKS.card}>
      <LabScoreHeader heading={configuration}>
        {size(relation)} {graph.pairCountSuffix}
      </LabScoreHeader>

      <LabelledRow className={equivalence.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {graph.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={equivalence.layout()}>
        <KinBoard
          classes={classes}
          graph={graph}
          houses={houses}
          selected={selected}
          relation={relation}
          focus={focus}
          draw={draw}
        />
        <ClosureChecks
          apply={apply}
          domain={domain}
          relation={relation}
          isEquivalence={isEquivalence}
          configuration={configuration}
          added={added}
          properties={properties}
          report={report}
          graph={graph}
          focused={focused}
          setFocused={setFocused}
        />
      </div>

      <EquivalenceClassList classes={classes} copy={classCopy} />
    </section>
  );
}
