"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";
import { actNumberAt, FULL_SIZE } from "./stage-kit";
import type { CssVarStyle } from "@/lib/css-vars";

const STAGE_STYLE: React.CSSProperties = { backgroundColor: "#0d161f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const ACT_STYLE: React.CSSProperties = { position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };
const STRINGS_AREA_STYLE: CssVarStyle = { width: "100%", "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" };
const STRINGS_TITLE_STYLE: React.CSSProperties = { textAlign: "center", fontSize: 22, marginBottom: 24, color: "#EBC163" };
const STRINGS_ROW_STYLE: React.CSSProperties = { display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" };
const STRING_STYLE: React.CSSProperties = { fontSize: 28, fontWeight: "bold" };
const LENGTH_STYLE: React.CSSProperties = { fontSize: 13, color: "#EBC163", marginTop: 6 };
const STRINGS_CAPTION_STYLE: React.CSSProperties = { textAlign: "center", fontSize: 16, marginTop: 22, color: "rgba(246,240,228,0.85)" };

export function ImportantSetsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = actNumberAt(frame);
  const active = pickScene(scenes, sceneLabels, scene - 1);
  const ringReveal = Math.min(4, Math.floor((frame % 110) / 22) + 1);
  const strReveal = Math.min(7, Math.floor(((frame - 110) % 110) / 14) + 1);
  const strings = active.items ?? [];
  const streamShift = (frame - 220) * 3;

  const outerRing = ringReveal >= 4 ? <><rect x="40" y="24" width="780" height="284" rx="34" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" /><text x="68" y="60" fill="#49B6C6" fontSize="22" fontWeight="bold">{t.realLayer}</text></> : null;
  const thirdRing = ringReveal >= 3 ? <><rect x="96" y="76" width="668" height="214" rx="28" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" /><text x="124" y="110" fill="#EBC163" fontSize="22" fontWeight="bold">{t.rationalLayer}</text></> : null;
  const secondRing = ringReveal >= 2 ? <><rect x="156" y="128" width="548" height="144" rx="22" fill="rgba(104,184,138,0.16)" stroke="#68B88A" strokeWidth="3" /><text x="184" y="160" fill="#68B88A" fontSize="22" fontWeight="bold">{t.integerLayer}</text></> : null;
  const nestedSetsAct = scene === 1 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      {outerRing}
      {thirdRing}
      {secondRing}
      <rect x="220" y="178" width="420" height="76" rx="18" fill="rgba(240,100,73,0.22)" stroke="#F06449" strokeWidth="3" />
      <text x="430" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">{t.naturalLayer}</text>
      <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="20"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  const stringCards = strings.map((s, idx) => {
    const look: React.CSSProperties = idx < strReveal
      ? { backgroundColor: "rgba(240,100,73,0.22)", border: "2px solid #F06449", opacity: 1 }
      : { backgroundColor: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.14)", opacity: 0.25 };
    const stringCardStyle: React.CSSProperties = { minWidth: 96, padding: "20px 16px", borderRadius: 16, textAlign: "center", ...look };
    const stringLength = s === "Λ" ? 0 : s.length;
    return (
      <div key={s} style={stringCardStyle}>
        <div style={STRING_STYLE}>{s}</div>
        <div style={LENGTH_STYLE}>{t.lengthPrefix}{stringLength}</div>
      </div>
    );
  });
  const stringsAct = scene === 2 ? (
    <div className="dark" style={STRINGS_AREA_STYLE}>
      <div style={STRINGS_TITLE_STYLE}>
        <RichMathText text={active.heading ?? ""} />
      </div>
      <div style={STRINGS_ROW_STYLE}>
        {stringCards}
      </div>
      <div style={STRINGS_CAPTION_STYLE}>
        <RichMathText text={active.caption} />
      </div>
    </div>
  ) : null;
  const streamBits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
    const x = 90 + ((i * 82 - (streamShift % 82) + 82) % 740);
    const bitFill = i % 2 === 0 ? "#F06449" : "#49B6C6";
    const bitText = i % 2 === 0 ? "0" : "1";
    return (<g key={i}><circle cx={x} cy="176" r="28" fill={bitFill} /><text x={x} y="184" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="bold">{bitText}</text></g>);
  });
  const streamAct = scene === 3 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <text x="430" y="76" textAnchor="middle" fill="#EBC163" fontSize="24" fontWeight="bold"><SvgMathText text={active.heading ?? ""} /></text>
      <rect x="40" y="128" width="780" height="96" rx="20" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="2.5" />
      {streamBits}
      <text x="430" y="294" textAnchor="middle" fill="#F6F0E4" fontSize="20"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} />

      <div style={ACT_STYLE}>
        {nestedSetsAct}

        {stringsAct}

        {streamAct}
      </div>
    </AbsoluteFill>
  );
}
