"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import type { CssVariableStyle } from "@/lib/css-variables";
import { DARK_STAGE } from "./stage-kit";
import { split, map } from "lodash-es";
import * as Drawing from "@/components/ui/Drawing";

export interface CompositionProps extends Record<string, unknown> {
  readonly scenes: AnimationSceneData[];
  readonly sceneLabels?: string[];
  readonly stageLabels?: Record<string, string>;
}

export function pickScene(
  scenes: AnimationSceneData[],
  sceneLabels: string[] | undefined,
  sceneIndex: number
): AnimationSceneData {
  const scene = scenes[sceneIndex];
  const label = sceneLabels?.[sceneIndex];
  return {
    badge: scene.badge,
    formulaTag: scene.formulaTag,
    heading: scene.heading ?? label,
    caption: scene.caption ?? label ?? "",
    items: scene.items,
  };
}

const HEADER_STYLE: CssVariableStyle = {
  position: "relative",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 16,
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};

interface StageHeaderProps {
  readonly badge: string;
  readonly formulaTag: string;
  readonly badgeColor?: string;
  readonly tagColor?: string;
  readonly tagBorder?: string;
}

export function StageHeader({
  badge,
  formulaTag,
  badgeColor = "#EBC163",
  tagColor = "#5EEAD4",
  tagBorder = "rgba(94,234,212,0.28)",
}: StageHeaderProps) {
  const badgeStyle: React.CSSProperties = {
    fontSize: 15,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: badgeColor,
    fontWeight: 700,
  };
  const tagStyle: React.CSSProperties = {
    fontSize: 14,
    fontFamily: "monospace",
    color: tagColor,
    background: "rgba(15,23,42,0.7)",
    padding: "6px 14px",
    borderRadius: 99,
    border: `1px solid ${tagBorder}`,
  };
  return (
    <Drawing.Panel className={DARK_STAGE} style={HEADER_STYLE}>
      <Drawing.Panel style={badgeStyle}>{badge}</Drawing.Panel>
      <Drawing.Panel style={tagStyle}>
        <RichMathText text={formulaTag} />
      </Drawing.Panel>
    </Drawing.Panel>
  );
}

const SUPERSCRIPT = { baselineShift: "super", fontSize: "0.72em" } as const;

const renderMathPart = (part: string, index: number) => {
  const supremum = part.match(/^([A-Za-z𝔹ℕℤℚℝ])\^([ωn*+\d]+)$/u);
  if (supremum) {
    return (
      <React.Fragment key={index}>
        {supremum[1]}
        <tspan {...SUPERSCRIPT}>{supremum[2]}</tspan>
      </React.Fragment>
    );
  }
  const star = part.match(/^([A-Za-z𝔹])\*$/u);
  if (star) {
    return (
      <React.Fragment key={index}>
        {star[1]}
        <tspan {...SUPERSCRIPT}>*</tspan>
      </React.Fragment>
    );
  }
  return <React.Fragment key={index}>{part}</React.Fragment>;
};

interface SvgMathTextProps {
  readonly text: string;
}

export function SvgMathText({ text }: SvgMathTextProps) {
  const parts = split(text, /([A-Za-z𝔹ℕℤℚℝ]\^[ωn*+\d]+|[A-Za-z𝔹]\*)/gu);
  const mathParts = map(parts, renderMathPart);
  return <>{mathParts}</>;
}
