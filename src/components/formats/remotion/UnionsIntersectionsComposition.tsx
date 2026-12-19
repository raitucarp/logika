"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";
import { actNumberAt, FULL_SIZE } from "./stage-kit";

const STAGE_STYLE: React.CSSProperties = { backgroundColor: "#0d161f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" };
const ACT_STYLE: React.CSSProperties = { position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" };

export function UnionsIntersectionsComposition({ scenes, sceneLabels, stageLabels: t = {} }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = actNumberAt(frame);
  const active = pickScene(scenes, sceneLabels, scene - 1);
  const s1Progress = Math.min(1, frame / 50);
  const s2Shift = Math.sin(((frame - 110) / 30) * Math.PI) * 18;

  const unionAct = scene === 1 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <circle cx={330 + s1Progress * 30} cy="168" r="112" fill="rgba(240,100,73,0.28)" stroke="#F06449" strokeWidth="3" />
      <circle cx={530 - s1Progress * 30} cy="168" r="112" fill="rgba(73,182,198,0.28)" stroke="#49B6C6" strokeWidth="3" />
      <text x="295" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">{t.unionOnlyA}</text>
      <text x="430" y="176" textAnchor="middle" fill="#EBC163" fontSize="30" fontWeight="bold">a</text>
      <text x="565" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">{t.unionOnlyB}</text>
      <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  const intersectionAct = scene === 2 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <circle cx={365 - s2Shift} cy="164" r="108" fill="rgba(240,100,73,0.12)" stroke="#F06449" strokeWidth="2.5" />
      <circle cx={495 + s2Shift} cy="164" r="108" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="2.5" />
      <circle cx="430" cy="164" r="46" fill="rgba(235,193,99,0.34)" stroke="#EBC163" strokeWidth="3" />
      <text x="430" y="173" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="bold">{t.intersection}</text>
      <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  const differenceAct = scene === 3 ? (
    <svg viewBox="0 0 860 360" style={FULL_SIZE}>
      <circle cx="360" cy="164" r="110" fill="rgba(240,100,73,0.34)" stroke="#F06449" strokeWidth="3.5" />
      <circle cx="500" cy="164" r="110" fill="#0d161f" stroke="#49B6C6" strokeWidth="2.5" strokeDasharray="8 6" />
      <text x="308" y="174" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="bold">a</text>
      <text x="430" y="174" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="22">{t.differenceRemoved}</text>
      <text x="556" y="174" textAnchor="middle" fill="rgba(73,182,198,0.55)" fontSize="24">d</text>
      <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
    </svg>
  ) : null;
  return (
    <AbsoluteFill style={STAGE_STYLE}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} />

      <div style={ACT_STYLE}>
        {unionAct}

        {intersectionAct}

        {differenceAct}
      </div>
    </AbsoluteFill>
  );
}
