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
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { PropBadgePanel } from "./PropBadgePanel";
import { badgeReport } from "./prop-relation-math";
import { focusFor, relationTex } from "./prop-witness";
import { usePropRelation } from "./use-prop-relation";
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
    return (
      <button key={id} type="button" onClick={loadThisPreset} className={lab.toggle({ active: presetId === id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const presetNote = preset ? <p className={prop.note()}><RichMathText text={preset.note} /></p> : null;
  const graphFocus = focusVerdict ? focusFor(focusVerdict.witness) : null;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "solid" })}>{config.scorePrefix} {earned}/{verdicts.length}</span>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.presetsLabel}</span>
        {presetButtons}
        <button type="button" onClick={clear} className={lab.toggle({ shape: "pill", outlined: true })}>
          {copy.clearLabel}
        </button>
      </div>
      {presetNote}

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph
            stalls={stalls}
            rel={rel}
            selected={selected}
            focus={graphFocus}
            onNodeClick={draw}
          />
          <p className={prop.graphHint()}>
            {graphHint}
          </p>
          <div className={prop.relationBox()}>
            <span className={lab.label({ size: "xs", caps: true })}>{copy.relationLabel}</span>{" "}
            <MathTex tex={relationTex(rel)} />
          </div>
        </div>
        <div className={prop.panel()}>
          <span className={lab.label()}>{config.badgesLabel}</span>
          <PropBadgePanel badges={badges} verdicts={verdicts} copy={copy} focused={focused} onFocus={setFocused} />
        </div>
      </div>
    </section>
  );
}
