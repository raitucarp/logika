"use client";

import React from "react";
import { find, includes } from "lodash-es";
import type {
  PropertiesArrow,
  PropertiesGraphCopy,
  PropertiesStall,
  PropertiesTarget,
  PropertiesTargetConfiguration,
} from "@/data/schema/properties-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { PropArrowGraph } from "./PropArrowGraph";
import { relationTex } from "./prop-witness";
import { LAB_BADGES, LAB_BUTTONS } from "./lab-looks";
import { prop } from "./PropertiesLabs.styles";

interface TargetActionsProps {
  readonly configuration: PropertiesTargetConfiguration;
  readonly solved: string[];
  readonly target: PropertiesTarget;
  readonly claimImpossible: () => void;
  readonly clearRelation: () => void;
  readonly copy: PropertiesGraphCopy;
}

/** Call the target impossible, or clear the arrows. */
export function TargetActions({
  configuration,
  solved,
  target,
  claimImpossible,
  clearRelation,
  copy,
}: TargetActionsProps) {
  const isSolved = includes(solved, target.id);
  const solvedBadge = isSolved ? <span className={LAB_BADGES.solid}>{configuration.solvedBadge}</span> : null;
  return (
    <div className={prop.row()}>
      <button type={BUTTON_TYPE} onClick={claimImpossible} className={LAB_BUTTONS.outlined}>
        {configuration.impossibleLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={clearRelation} className={LAB_BUTTONS.plain}>
        {copy.clearLabel}
      </button>
      {solvedBadge}
    </div>
  );
}

interface StallGraphProps {
  readonly copy: PropertiesGraphCopy;
  readonly stalls: PropertiesStall[];
  readonly selected: string | null;
  readonly relation: PropertiesArrow[];
  readonly draw: (id: string) => void;
}

/** The stalls and the arrows drawn between them. */
export function StallGraph({ copy, stalls, selected, relation, draw }: StallGraphProps) {
  const selectedName = find(stalls, { id: selected ?? "" })?.name;
  const graphHint = selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint;
  return (
    <div className={prop.graphFrame()}>
      <PropArrowGraph stalls={stalls} relation={relation} selected={selected} onNodeClick={draw} />
      <p className={prop.graphHint()}>{graphHint}</p>
      <FormulaBox className={prop.relationBox()} tex={relationTex(relation)} />
    </div>
  );
}
