"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import type { CssVarStyle } from "@/lib/css-vars";
import { DARK_STAGE } from "./stage-kit";

export interface CompositionProps extends Record<string, unknown> {
  readonly scenes: AnimationSceneData[];
  readonly sceneLabels?: string[];
  readonly stageLabels?: Record<string, string>;
}

export function pickScene(
  scenes: AnimationSceneData[],
  sceneLabels: string[] | undefined,
  sceneIdx: number
): AnimationSceneData {
  const sc = scenes[sceneIdx];
  const label = sceneLabels?.[sceneIdx];
  return {
    badge: sc.badge,
    formulaTag: sc.formulaTag,
    heading: sc.heading ?? label,
    caption: sc.caption ?? label ?? "",
    items: sc.items,
  };
}

const HEADER_STYLE: CssVarStyle = {
  position: "relative",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 16,
  "--bg-elevated": "#13202e",
  "--border-hairline": "rgba(148,163,184,0.22)",
};

export function StageHeader({
  badge,
  formulaTag,
  badgeColor = "#EBC163",
  tagColor = "#5EEAD4",
  tagBorder = "rgba(94,234,212,0.28)",
}: {
  readonly badge: string;
  readonly formulaTag: string;
  readonly badgeColor?: string;
  readonly tagColor?: string;
  readonly tagBorder?: string;
}) {
  const badgeStyle: React.CSSProperties = { fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", color: badgeColor, fontWeight: 700 };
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
    <div
      className={DARK_STAGE}
      style={HEADER_STYLE}
    >
      <div style={badgeStyle}>
        {badge}
      </div>
      <div
        style={tagStyle}
      >
        <RichMathText text={formulaTag} />
      </div>
    </div>
  );
}

const SUPERSCRIPT = { baselineShift: "super", fontSize: "0.72em" } as const;

export function SvgMathText({ text }: { readonly text: string }) {
  const parts = text.split(/([A-Za-z𝔹ℕℤℚℝ]\^[ωn*+\d]+|[A-Za-z𝔹]\*)/gu);
  const mathParts = parts.map((part, idx) => {
    const sup = part.match(/^([A-Za-z𝔹ℕℤℚℝ])\^([ωn*+\d]+)$/u);
    if (sup) {
      return (
        <React.Fragment key={idx}>
          {sup[1]}
          <tspan {...SUPERSCRIPT}>{sup[2]}</tspan>
        </React.Fragment>
      );
    }
    const star = part.match(/^([A-Za-z𝔹])\*$/u);
    if (star) {
      return (
        <React.Fragment key={idx}>
          {star[1]}
          <tspan {...SUPERSCRIPT}>*</tspan>
        </React.Fragment>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
  return (
    <>
      {mathParts}
    </>
  );
}
