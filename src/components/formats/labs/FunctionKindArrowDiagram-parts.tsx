"use client";

import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { functionKind } from "./FunctionKindsLabs.styles";
import type {
  DancerNodeProps,
  MaterialNodeProps,
  RolledMaterialProps,
} from "./function-kind-arrow-diagram-parts-types";
import { FUNCTION_KIND_ARROW_STEPS, NODE_RADIUS, rowY } from "./function-kind-arrow-steps";

/** A mat rolled up and laid aside, outside the codomain. */
export function RolledMaterial({ rugs, rowIndex, name }: RolledMaterialProps) {
  const spareBoxY = rowY(rugs.length + rowIndex) - 8;
  const spareNameY = rowY(rugs.length + rowIndex) + 5;
  return (
    <g {...FUNCTION_KIND_ARROW_STEPS.spareMaterial}>
      <rect {...FUNCTION_KIND_ARROW_STEPS.spareBox} y={spareBoxY} />
      <text {...FUNCTION_KIND_ARROW_STEPS.spareName} y={spareNameY}>
        {name}
      </text>
    </g>
  );
}

/** One mat of B, marked when it is empty or shared. */
export function MaterialNode({ verdict, id, isShared, isReadOnly, onRug, press, rowIndex, name }: MaterialNodeProps) {
  const isEmptyMaterial = includes(verdict.emptySeats, id);
  const stroke = match({ isEmptyMat: isEmptyMaterial, isShared: isShared(id) })
    .with({ isEmptyMat: true }, constant("var(--accent-primary)"))
    .with({ isShared: true }, constant("var(--accent-gold)"))
    .otherwise(constant("var(--accent-secondary)"));
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const clickMaterial = () => onRug?.(id);
  const chooseMaterial = () => onRug?.(id);
  const pressMaterial = isReadOnly ? undefined : press(chooseMaterial);
  const materialFill = isShared(id)
    ? "color-mix(in srgb, var(--accent-gold) 30%, var(--bg-surface))"
    : "var(--bg-surface)";
  const materialDash = isEmptyMaterial ? "4 3" : undefined;
  const materialTextFill = isEmptyMaterial ? "var(--accent-primary)" : "var(--ink-muted)";
  const materialBoxY = rowY(rowIndex) - NODE_RADIUS + 2;
  const materialLabelY = rowY(rowIndex) + 5;
  const materialNameY = rowY(rowIndex) + 5;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      className={functionKind.node({ readOnly: isReadOnly })}
      onClick={clickMaterial}
      onKeyDown={pressMaterial}
    >
      <rect
        {...FUNCTION_KIND_ARROW_STEPS.materialBox}
        y={materialBoxY}
        fill={materialFill}
        stroke={stroke}
        strokeDasharray={materialDash}
      />
      <text {...FUNCTION_KIND_ARROW_STEPS.materialLabel} y={materialLabelY}>
        {id}
      </text>
      <text {...FUNCTION_KIND_ARROW_STEPS.materialName} y={materialNameY} fill={materialTextFill}>
        {name}
      </text>
    </g>
  );
}

/** One dancer of A, lit when picked. */
export function DancerNode({ isReadOnly, onDancer, id, press, selected, rowIndex, name }: DancerNodeProps) {
  const nodeRole = isReadOnly ? undefined : "button";
  const nodeTabIndex = isReadOnly ? undefined : 0;
  const dancerPressed = isReadOnly ? undefined : selected === id;
  const clickDancer = () => onDancer?.(id);
  const chooseDancer = () => onDancer?.(id);
  const pressDancer = isReadOnly ? undefined : press(chooseDancer);
  const dancerFill = selected === id ? "var(--accent-gold)" : "transparent";
  const dancerStroke = selected === id ? "var(--accent-gold)" : "var(--accent-secondary)";
  const dancerLabelY = rowY(rowIndex) + 5;
  const dancerNameY = rowY(rowIndex) + 4;
  return (
    <g
      role={nodeRole}
      tabIndex={nodeTabIndex}
      aria-label={name}
      aria-pressed={dancerPressed}
      className={functionKind.node({ readOnly: isReadOnly })}
      onClick={clickDancer}
      onKeyDown={pressDancer}
    >
      <circle {...FUNCTION_KIND_ARROW_STEPS.dancerHalo} cy={rowY(rowIndex)} fill={dancerFill} />
      <circle {...FUNCTION_KIND_ARROW_STEPS.dancerDisc} cy={rowY(rowIndex)} stroke={dancerStroke} />
      <text {...FUNCTION_KIND_ARROW_STEPS.dancerLabel} y={dancerLabelY}>
        {id}
      </text>
      <text {...FUNCTION_KIND_ARROW_STEPS.dancerName} y={dancerNameY}>
        {name}
      </text>
    </g>
  );
}
