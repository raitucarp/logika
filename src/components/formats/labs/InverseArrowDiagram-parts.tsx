"use client";

import React from "react";
import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { inverse } from "./InversesLabs.styles";
import type { SignNodeProps, SpellingNodeProps } from "./inverse-arrow-diagram-parts-types";
import { INVERSE_ARROW_STEPS, NODE, rowY } from "./inverse-arrow-steps";

const press = (mapping: VoidFunction) => (event: React.KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  mapping();
};

/** One spelling of the codomain. */
export function SpellingNode({
  selected,
  id,
  lostSpellings,
  isReadOnly,
  onSpelling,
  unreached,
  rowIndex,
  name,
}: SpellingNodeProps) {
  const stroke = match({ isPicked: selected === id, isLost: includes(lostSpellings, id) })
    .with({ isPicked: false, isLost: true }, constant("var(--accent-primary)"))
    .otherwise(constant("var(--accent-gold)"));
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const spellingPressed = isReadOnly ? undefined : selected === id;
  const clickSpelling = () => onSpelling?.(id);
  const chooseSpelling = () => onSpelling?.(id);
  const pressSpelling = isReadOnly ? undefined : press(chooseSpelling);
  const haloFill = selected === id ? "var(--accent-gold)" : "transparent";
  const spellingStrokeWidth = includes(lostSpellings, id) ? 3 : 2.2;
  const spellingDash = includes(unreached, id) ? "5 3" : undefined;
  const spellingHaloY = rowY(rowIndex) - NODE.height / 2 - 5;
  const spellingPlateY = rowY(rowIndex) - NODE.height / 2;
  const spellingLabelY = rowY(rowIndex) + 5;
  const spellingNameY = rowY(rowIndex) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      aria-pressed={spellingPressed}
      className={inverse.node({ readOnly: isReadOnly })}
      onClick={clickSpelling}
      onKeyDown={pressSpelling}
    >
      <rect {...INVERSE_ARROW_STEPS.spellingHalo} y={spellingHaloY} fill={haloFill} />
      <rect
        {...INVERSE_ARROW_STEPS.spellingPlate}
        y={spellingPlateY}
        stroke={stroke}
        strokeWidth={spellingStrokeWidth}
        strokeDasharray={spellingDash}
      />
      <text {...INVERSE_ARROW_STEPS.spellingLabel} y={spellingLabelY}>
        {id}
      </text>
      <text {...INVERSE_ARROW_STEPS.spellingName} y={spellingNameY}>
        {name}
      </text>
    </g>
  );
}

/** One sign of the domain. */
export function SignNode({ lostSigns, id, isReadOnly, onSign, rowIndex, name }: SignNodeProps) {
  const isLost = includes(lostSigns, id);
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickSign = () => onSign?.(id);
  const chooseSign = () => onSign?.(id);
  const pressSign = isReadOnly ? undefined : press(chooseSign);
  const signStroke = isLost ? "var(--accent-primary)" : "var(--accent-secondary)";
  const signStrokeWidth = isLost ? 3 : 2.2;
  const signPlateY = rowY(rowIndex) - NODE.height / 2;
  const signLabelY = rowY(rowIndex) + 5;
  const signNameY = rowY(rowIndex) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={inverse.node({ readOnly: isReadOnly })}
      onClick={clickSign}
      onKeyDown={pressSign}
    >
      <rect {...INVERSE_ARROW_STEPS.signPlate} y={signPlateY} stroke={signStroke} strokeWidth={signStrokeWidth} />
      <text {...INVERSE_ARROW_STEPS.signLabel} y={signLabelY}>
        {id}
      </text>
      <text {...INVERSE_ARROW_STEPS.signName} y={signNameY}>
        {name}
      </text>
    </g>
  );
}
