"use client";

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";
import { RichMathText } from "@/components/RichMathText";
import { actNumberAt, FULL_SIZE } from "./stage-kit";
import type { CssVarStyle } from "@/lib/css-vars";

const STAGE_STYLE: React.CSSProperties = { backgroundColor: "#0e171f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const ACT_STYLE: React.CSSProperties = { position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };
const POWER_SET_STYLE: CssVarStyle = { width: "100%", "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" };
const POWER_SET_TITLE_STYLE: React.CSSProperties = { textAlign: "center", fontSize: 22, marginBottom: 20, color: "#EBC163" };
const SUBSET_GRID_STYLE: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 };
const POWER_SET_CAPTION_STYLE: React.CSSProperties = { textAlign: "center", fontSize: 16, marginTop: 16, color: "rgba(246,240,228,0.85)" };

export function SubsetsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = actNumberAt(frame);
  const active = pickScene(scenes, sceneLabels, scene - 1);
  const s1Pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2Align = interpolate(Math.max(0, frame - 110), [15, 75], [95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const revealed = Math.min(8, Math.floor(Math.max(0, frame - 220) / 11) + 1);
  const subsets = active.items ?? [];

  const nestedAct = scene === 1 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <circle cx="430" cy="170" r="142" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="3" />
      <text x="585" y="68" fill="#49B6C6" fontSize="22" fontWeight="bold">{t.setB}</text>
      <g transform={`translate(390, 170) scale(${s1Pulse})`}>
        <circle r="78" fill="rgba(240,100,73,0.2)" stroke="#F06449" strokeWidth="3" />
        <circle cx="-24" cy="4" r="20" fill="#F06449" /><text x="-24" y="11" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">a</text>
        <circle cx="24" cy="4" r="20" fill="#EBC163" /><text x="24" y="11" textAnchor="middle" fill="#111" fontSize="22" fontWeight="bold">b</text>
        <text x="0" y="-92" textAnchor="middle" fill="#F06449" fontSize="20" fontWeight="bold">{t.setA}</text>
      </g>
      <circle cx="515" cy="174" r="20" fill="#49B6C6" /><text x="515" y="181" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">c</text>
      <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  const alignmentLabel = s2Align < 12 ? t.equality : t.mutualSubset;
  const mutualAct = scene === 2 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <circle cx={430 - s2Align} cy="168" r="106" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="3" />
      <circle cx={430 + s2Align} cy="168" r="106" fill="rgba(73,182,198,0.18)" stroke="#49B6C6" strokeWidth="3" />
      <text x="430" y="178" textAnchor="middle" fill="#FFF" fontSize="34" fontWeight="bold">{alignmentLabel}</text>
      <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  const subsetCards = subsets.map((label, idx) => {
    const look: React.CSSProperties = idx < revealed
      ? { backgroundColor: "rgba(73,182,198,0.22)", border: "2px solid #49B6C6", opacity: 1, transform: "scale(1)" }
      : { backgroundColor: "rgba(255,255,255,0.04)", border: "2px solid rgba(255,255,255,0.12)", opacity: 0.25, transform: "scale(0.92)" };
    const subsetCardStyle: React.CSSProperties = { padding: "20px 12px", borderRadius: 16, textAlign: "center", fontSize: 22, fontWeight: "bold", ...look };
    return (
      <div key={label} style={subsetCardStyle}>
        {label}
      </div>
    );
  });
  const powerSetAct = scene === 3 ? (
    <div className="dark" style={POWER_SET_STYLE}>
      <div style={POWER_SET_TITLE_STYLE}>
        <RichMathText text={active.heading ?? ""} />
      </div>
      <div style={SUBSET_GRID_STYLE}>
        {subsetCards}
      </div>
      <div style={POWER_SET_CAPTION_STYLE}>
        <RichMathText text={active.caption} />
      </div>
    </div>
  ) : null;
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#49B6C6" tagColor="#EBC163" tagBorder="rgba(235,193,99,0.3)" />

      <div style={ACT_STYLE}>
        {nestedAct}

        {mutualAct}

        {powerSetAct}
      </div>
    </AbsoluteFill>
  );
}
