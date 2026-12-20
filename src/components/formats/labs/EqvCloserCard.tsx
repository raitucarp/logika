"use client";

import React from "react";
import { find, map, size } from "lodash-es";
import type {
  EquivalenceClassCopy,
  EquivalenceCloserConfig,
  EquivalenceGraphCopy,
  EquivalenceHouse,
  EquivalencePropertyCopy,
} from "@/data/schema/equivalence-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EqvClassList } from "./EqvClassList";
import { useEqvCloser } from "./use-eqv-closer";
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";
import { ClosureChecks, KinBoard } from "./EqvCloserCard-parts";

interface EqvCloserCardProps {
  readonly config: EquivalenceCloserConfig;
  readonly houses: EquivalenceHouse[];
  readonly properties: EquivalencePropertyCopy[];
  readonly graph: EquivalenceGraphCopy;
  readonly classCopy: EquivalenceClassCopy;
}

/** Lab 1: draw kin links between houses, let the lab close them, and watch the kin groups appear. */
export function EqvCloserCard({ config, houses, properties, graph, classCopy }: EqvCloserCardProps) {
  const { rel, selected, presetId, focused, setFocused, added, report, isEqv, classes, focus, apply, loadPreset, clear, draw, domain } =
    useEqvCloser(config, houses);
  const preset = find(config.presets, { id: presetId ?? "" });

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={eqv.note()} text={preset.note} /> : null;

  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.solid}>
          {size(rel)} {graph.pairCountSuffix}
        </span>
      </div>

      <LabelledRow className={eqv.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {graph.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={eqv.layout()}>
        <KinBoard classes={classes} graph={graph} houses={houses} selected={selected} rel={rel} focus={focus} draw={draw} />
        <ClosureChecks
          apply={apply}
          domain={domain}
          rel={rel}
          isEqv={isEqv}
          config={config}
          added={added}
          properties={properties}
          report={report}
          graph={graph}
          focused={focused}
          setFocused={setFocused}
        />
      </div>

      <EqvClassList classes={classes} copy={classCopy} />
    </section>
  );
}
