"use client";

import React from "react";
import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { IN_TAB_ORDER } from "@/components/ui/attributes";
import type { NatValue } from "./function-kind-nat-math";
import { BUTTON_ROLE } from "./lab-looks";
import { functionKind } from "./FunctionKindsLabs.styles";
import type { ValueNodeProps } from "./function-kind-natural-strip-types";

export const TOP = 58;

export const BOTTOM = 196;

export const NODE_RADIUS = 15;

const STEP = 54;

export const xAt = (number: number) => 120 + number * STEP;

const valueStroke = ({ status, inWindow }: NatValue) => {
  const otherwiseReachedStroke = () => (inWindow.length > 1 ? "var(--accent-gold)" : "var(--accent-secondary)");
  return match(status).with("miss", constant("var(--accent-primary)")).otherwise(otherwiseReachedStroke);
};

export const FUNCTION_KIND_NATURAL_STRIP = {
  farValue: { y: BOTTOM - 54, textAnchor: "end", fontSize: "12", fill: "var(--ink-muted)" },
  inputDisc: {
    cy: TOP,
    r: NODE_RADIUS,
    fill: "var(--bg-surface)",
    stroke: "var(--accent-secondary)",
    strokeWidth: 2.2,
  },
  inputLabel: { y: TOP + 5, textAnchor: "middle", fontSize: "14", fontWeight: "700", fill: "var(--ink-primary)" },
  valueHalo: { cy: BOTTOM, r: NODE_RADIUS + 6, opacity: 0.3 },
  valueDisc: { cy: BOTTOM, r: NODE_RADIUS, strokeWidth: 2.4 },
  valueLabel: { y: BOTTOM + 5, textAnchor: "middle", fontSize: "14", fontWeight: "700", fill: "var(--ink-primary)" },
  drawing: { className: functionKind.stripSvg(), fill: "none" },
  inputsName: { x: 14, y: TOP + 5, fontSize: "13", fontWeight: "700", fill: "var(--accent-secondary)" },
  valuesName: { x: 14, y: BOTTOM + 5, fontSize: "13", fontWeight: "700", fill: "var(--accent-gold)" },
} as const;

/** One possible value, ringed when nothing reaches it. */
export function ValueNode({ onPick, value, picked }: ValueNodeProps) {
  const pickValue = () => onPick(value.y);
  const pressValue = (event: React.KeyboardEvent<SVGGElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onPick(value.y);
    }
  };
  const isPickedValue = picked === value.y;
  const haloFill = isPickedValue ? "var(--accent-gold)" : "transparent";
  const valueFill =
    value.inWindow.length > 1 ? "color-mix(in srgb, var(--accent-gold) 35%, var(--bg-surface))" : "var(--bg-surface)";
  const valueDash = value.status === "outside" || value.status === "miss" ? "4 3" : undefined;
  return (
    <g
      role={BUTTON_ROLE}
      tabIndex={IN_TAB_ORDER}
      aria-label={String(value.y)}
      aria-pressed={isPickedValue}
      className={functionKind.node()}
      onClick={pickValue}
      onKeyDown={pressValue}
    >
      <circle cx={xAt(value.y)} {...FUNCTION_KIND_NATURAL_STRIP.valueHalo} fill={haloFill} />
      <circle
        cx={xAt(value.y)}
        {...FUNCTION_KIND_NATURAL_STRIP.valueDisc}
        fill={valueFill}
        stroke={valueStroke(value)}
        strokeDasharray={valueDash}
      />
      <text x={xAt(value.y)} {...FUNCTION_KIND_NATURAL_STRIP.valueLabel}>
        {value.y}
      </text>
    </g>
  );
}
