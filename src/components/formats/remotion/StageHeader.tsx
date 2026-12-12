"use client";

import React from "react";
import type { AnimationSceneData } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export interface CompositionProps extends Record<string, unknown> {
  scenes?: AnimationSceneData[];
  sceneLabels?: string[];
}

export function pickScene(
  scenes: AnimationSceneData[] | undefined,
  sceneLabels: string[] | undefined,
  sceneIdx: number,
  defaults: AnimationSceneData
): AnimationSceneData {
  const sc = scenes?.[sceneIdx];
  const label = sceneLabels?.[sceneIdx];
  return {
    badge: sc?.badge ?? defaults.badge,
    formulaTag: sc?.formulaTag ?? defaults.formulaTag,
    heading: sc?.heading ?? label ?? defaults.heading,
    caption: sc?.caption ?? label ?? defaults.caption,
    items: sc?.items ?? defaults.items,
  };
}

export function StageHeader({
  badge,
  formulaTag,
  badgeColor = "#EBC163",
  tagColor = "#5EEAD4",
  tagBorder = "rgba(94,234,212,0.28)",
}: {
  badge: string;
  formulaTag: string;
  badgeColor?: string;
  tagColor?: string;
  tagBorder?: string;
}) {
  return (
    <div
      className="dark"
      style={
        {
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          "--bg-elevated": "#13202e",
          "--border-hairline": "rgba(148,163,184,0.22)",
        } as React.CSSProperties
      }
    >
      <div style={{ fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", color: badgeColor, fontWeight: 700 }}>
        {badge}
      </div>
      <div
        style={{
          fontSize: 14,
          fontFamily: "monospace",
          color: tagColor,
          background: "rgba(15,23,42,0.7)",
          padding: "6px 14px",
          borderRadius: 99,
          border: `1px solid ${tagBorder}`,
        }}
      >
        <RichMathText text={formulaTag} />
      </div>
    </div>
  );
}

export function SvgMathText({ text }: { text: string }) {
  const parts = text.split(/([A-Za-z𝔹ℕℤℚℝ]\^[ωn*+\d]+|[A-Za-z𝔹]\*)/gu);
  return (
    <>
      {parts.map((part, idx) => {
        const sup = part.match(/^([A-Za-z𝔹ℕℤℚℝ])\^([ωn*+\d]+)$/u);
        if (sup) {
          return (
            <React.Fragment key={idx}>
              {sup[1]}
              <tspan baselineShift="super" fontSize="0.72em">{sup[2]}</tspan>
            </React.Fragment>
          );
        }
        const star = part.match(/^([A-Za-z𝔹])\*$/u);
        if (star) {
          return (
            <React.Fragment key={idx}>
              {star[1]}
              <tspan baselineShift="super" fontSize="0.72em">*</tspan>
            </React.Fragment>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
