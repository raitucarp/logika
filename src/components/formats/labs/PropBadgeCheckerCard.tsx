"use client";

import React, { useMemo, useState } from "react";
import { countBy, find, map } from "lodash-es";
import type {
  PropertiesBadgeCopy,
  PropertiesCheckerConfig,
  PropertiesGraphCopy,
  PropertiesStall,
  RelationPropertyId,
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
import { LAB_BADGES, LAB_BUTTONS, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface PropBadgeCheckerCardProps {
  readonly config: PropertiesCheckerConfig;
  readonly stalls: PropertiesStall[];
  readonly badges: PropertiesBadgeCopy[];
  readonly copy: PropertiesGraphCopy;
}

/** Lab 1: draw arrows between stalls and watch the seven badges light up or break. */
export function PropBadgeCheckerCard({ config, stalls, badges, copy }: PropBadgeCheckerCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const { rel, selected, clickNode, replace } = usePropRelation(domain, config.startArrows);
  const [focused, setFocused] = useState<RelationPropertyId | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);

  const verdicts = badgeReport(domain, rel);
  const focusVerdict = find(verdicts, ({ id }) => id === focused);
  const earned = countBy(verdicts, ({ witness }) => witness === null).true ?? 0;
  const preset = find(config.presets, { id: presetId ?? "" });

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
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

  const presetButtons = map(config.presets, ({ id, label }) => {
    const loadThisPreset = () => loadPreset(id);
    const presetButtonClassName = lab.toggle({ active: presetId === id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadThisPreset} className={presetButtonClassName}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <RichLine className={prop.note()} text={preset.note} /> : null;
  const graphFocus = focusVerdict ? focusFor(focusVerdict.witness) : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.solid}>
          {config.scorePrefix} {earned}/{verdicts.length}
        </span>
      </div>

      <LabelledRow className={prop.row()} label={config.presetsLabel}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clear} className={LAB_BUTTONS.outlined}>
          {copy.clearLabel}
        </button>
      </LabelledRow>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph stalls={stalls} rel={rel} selected={selected} focus={graphFocus} onNodeClick={draw} />
          <p className={prop.graphHint()}>{graphHint}</p>
          <LabelledRow className={prop.relationBox()} label={copy.relationLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
            {" "}
            <MathTex tex={relationTex(rel)} />
          </LabelledRow>
        </div>
        <LabelledRow className={prop.panel()} label={config.badgesLabel}>
          <PropBadgePanel badges={badges} verdicts={verdicts} copy={copy} focused={focused} onFocus={setFocused} />
        </LabelledRow>
      </div>
    </section>
  );
}
