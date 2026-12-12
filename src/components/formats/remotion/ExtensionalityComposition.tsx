"use client";

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";

const DEFAULTS = [
  { badge: "Babak 1 / 3 · Ekstensionalitas", formulaTag: "A = B ↔ ∀x (x ∈ A ↔ x ∈ B)", heading: "Wadah A: {a, a, b} vs Wadah B: {b, a}", caption: "Duplikat melebur · Urutan tak berpengaruh · Pasangan unsur cocok 2 arah" },
  { badge: "Babak 2 / 3 · Ekstensionalitas", formulaTag: "{6} = { x | x sempurna, 0 < x < 10 }", heading: "Saringan Sifat φ(x): bilangan bulat positif sempurna < 10", caption: "{6} = { x | x sempurna dan 0 < x < 10 }" },
  { badge: "Babak 3 / 3 · Ekstensionalitas", formulaTag: "A = B = ∅", heading: "Wadah Kosong A & Wadah Kosong B", caption: "Tiada satu pun unsur pembeda → A = B (Himpunan Kosong Tunggal)" },
];

export function ExtensionalityComposition({ scenes, sceneLabels }: CompositionProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const active = pickScene(scenes, sceneLabels, scene - 1, DEFAULTS[scene - 1]);

  const s1Collapse = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 13 } });
  const dupFade = interpolate(frame, [26, 52], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const arcGlow = interpolate(frame, [52, 85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2Local = Math.max(0, frame - 110);
  const sieveDrop = interpolate(s2Local, [10, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ringPulse = spring({ frame: Math.max(0, s2Local - 65), fps, config: { damping: 12 } });
  const s3Local = Math.max(0, frame - 220);
  const mergeDist = interpolate(s3Local, [18, 76], [175, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const haloScale = interpolate(s3Local, [72, 100], [0.6, 1.15], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d131d", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} />

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="245" cy="175" r="118" fill="rgba(240,100,73,0.1)" stroke="#F06449" strokeWidth="2.5" />
            <text x="245" y="42" textAnchor="middle" fill="#F06449" fontSize="18" fontWeight="bold">Wadah A: {"{a, a, b}"}</text>
            <circle cx="615" cy="175" r="118" fill="rgba(73,182,198,0.1)" stroke="#49B6C6" strokeWidth="2.5" />
            <text x="615" y="42" textAnchor="middle" fill="#49B6C6" fontSize="18" fontWeight="bold">Wadah B: {"{b, a}"}</text>
            <path d="M 215 150 Q 430 45 645 198" fill="none" stroke="#EBC163" strokeWidth="2.5" strokeDasharray="8 6" opacity={arcGlow} />
            <path d="M 275 205 Q 430 305 585 150" fill="none" stroke="#49B6C6" strokeWidth="2.5" strokeDasharray="8 6" opacity={arcGlow} />
            <g transform="translate(215, 150)"><circle r="30" fill="#F06449" /><text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">a</text></g>
            <g transform={`translate(${275 - s1Collapse * 60}, ${110 + s1Collapse * 40})`} opacity={dupFade}><circle r="26" fill="#F06449" stroke="#F6F0E4" strokeDasharray="4 4" strokeWidth="2" /><text textAnchor="middle" dy="8" fill="#FFF" fontSize="20">a</text></g>
            <g transform="translate(275, 205)"><circle r="30" fill="#49B6C6" /><text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">b</text></g>
            <g transform="translate(585, 150)"><circle r="30" fill="#49B6C6" /><text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">b</text></g>
            <g transform="translate(645, 198)"><circle r="30" fill="#F06449" /><text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">a</text></g>
            <g transform="translate(430, 175)" opacity={arcGlow}><rect x="-46" y="-22" width="92" height="44" rx="22" fill="#1f5c6e" stroke="#EBC163" strokeWidth="2" /><text textAnchor="middle" dy="7" fill="#FFF" fontSize="20" fontWeight="bold">A = B</text></g>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <polygon points="150,120 710,120 560,185 300,185" fill="rgba(235,193,99,0.12)" stroke="#EBC163" strokeWidth="2.5" />
            <text x="430" y="102" textAnchor="middle" fill="#EBC163" fontSize="18" fontWeight="bold"><SvgMathText text={active.heading ?? ""} /></text>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, idx) => {
              const x = 185 + idx * 61;
              const isPerfect = n === 6;
              const y = isPerfect ? 54 + sieveDrop * 206 : 54 + Math.min(sieveDrop * 88, 56);
              return (
                <g key={n} transform={`translate(${x}, ${y})`} opacity={isPerfect ? 1 : 0.4}>
                  <circle r="21" fill={isPerfect ? "#49B6C6" : "#334155"} stroke={isPerfect ? "#F6F0E4" : "none"} strokeWidth="2.5" />
                  <text textAnchor="middle" dy="7" fill="#FFF" fontSize="18" fontWeight="bold">{n}</text>
                </g>
              );
            })}
            <g transform={`translate(490, 260) scale(${0.7 + ringPulse * 0.3})`}>
              <circle r="48" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" strokeDasharray="6 4" />
              <text x="72" y="6" fill="#5EEAD4" fontSize="16" fontFamily="monospace">1 + 2 + 3 = 6</text>
            </g>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="430" cy="170" r={110 * haloScale} fill="rgba(235,193,99,0.08)" />
            <g transform={`translate(${430 - mergeDist}, 170)`}><circle r="86" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" strokeDasharray="8 6" /><text textAnchor="middle" dy="-102" fill="#EBC163" fontSize="20">Wadah Kosong A</text></g>
            <g transform={`translate(${430 + mergeDist}, 170)`}><circle r="86" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" strokeDasharray="8 6" /><text textAnchor="middle" dy="118" fill="#49B6C6" fontSize="20">Wadah Kosong B</text></g>
            <text x="430" y="186" textAnchor="middle" fill="#F6F0E4" fontSize="54" fontWeight="bold">∅</text>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="20"><SvgMathText text={active.caption} /></text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
