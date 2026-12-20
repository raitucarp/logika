"use client";

import React, { useMemo, useState } from "react";
import { countBy, find, map } from "lodash-es";
import type {
  PropertiesBadgeCopy,
  PropertiesCheckerConfiguration,
  PropertiesGraphCopy,
  PropertiesStall,
  RelationPropertyId,
  PropertiesPreset,
} from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropArrowGraph } from "./PropArrowGraph";
import { PropBadgePanel } from "./PropBadgePanel";
import { badgeReport } from "./prop-relation-math";
import { focusFor, relationTex } from "./prop-witness";
import { usePropRelation } from "./use-prop-relation";
import { LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";
import { LabScoreHeader } from "./LabScoreHeader";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import type { BadgeVerdict } from "./prop-relation-math";

interface PropBadgeCheckerCardProps {
  readonly configuration: PropertiesCheckerConfiguration;
  readonly stalls: PropertiesStall[];
  readonly badges: PropertiesBadgeCopy[];
  readonly copy: PropertiesGraphCopy;
}

const hasNoWitness = ({ witness }: BadgeVerdict) => witness === null;

/** Lab 1: draw arrows between stalls and watch the seven badges light up or break. */
export function PropBadgeCheckerCard({ configuration, stalls, badges, copy }: PropBadgeCheckerCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const { relation, selected, clickNode, replace } = usePropRelation(domain, configuration.startArrows);
  const [focused, setFocused] = useState<RelationPropertyId | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);

  const verdicts = badgeReport(domain, relation);
  const isFocusedVerdict = ({ id }: BadgeVerdict) => id === focused;
  const focusVerdict = find(verdicts, isFocusedVerdict);
  const earned = countBy(verdicts, hasNoWitness).true ?? 0;
  const preset = find(configuration.presets, { id: presetId ?? "" });

  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
    if (!next) return;
    setPresetId(id);
    replace(next.arrows);
  };

  const draw = (id: string) => {
    setPresetId(null);
    clickNode(id);
  };

  const clear = () => {
    setPresetId(null);
    replace([]);
  };

  const selectedName = find(stalls, { id: selected ?? "" })?.name;
  const renderPresetButton = ({ id, label }: PropertiesPreset) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  };

  const presetButtons = map(configuration.presets, renderPresetButton);
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const graphFocus = focusVerdict ? focusFor(focusVerdict.witness) : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  return (
    <section className={LAB_LOOKS.card}>
      <LabScoreHeader heading={configuration}>
        {configuration.scorePrefix} {earned}/{verdicts.length}
      </LabScoreHeader>

      <LabelledRow className={prop.row()} label={configuration.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {copy.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph
            stalls={stalls}
            relation={relation}
            selected={selected}
            focus={graphFocus}
            onNodeClick={draw}
          />
          <p className={prop.graphHint()}>{graphHint}</p>
          <LabelledRow
            className={prop.relationBox()}
            label={copy.relationLabel}
            labelClassName={LAB_LOOKS.smallCapsLabel}
          >
            {" "}
            <MathTex tex={relationTex(relation)} />
          </LabelledRow>
        </div>
        <LabelledRow className={prop.panel()} label={configuration.badgesLabel}>
          <PropBadgePanel badges={badges} verdicts={verdicts} copy={copy} focused={focused} onFocus={setFocused} />
        </LabelledRow>
      </div>
    </section>
  );
}
