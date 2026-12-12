"use client";

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";
import { RichMathText } from "@/components/RichMathText";

const DEFAULTS = [
  { badge: "Babak 1 / 3 · Himpunan Bagian & Kuasa", formulaTag: "|℘(A)| = 2ⁿ", heading: "A = {a, b} termuat di dalam B = {a, b, c}", caption: "A ⊆ B ↔ (∀x ∈ A) x ∈ B" },
  { badge: "Babak 2 / 3 · Himpunan Bagian & Kuasa", formulaTag: "A ⊆ B ∧ B ⊆ A", heading: "Saling Termuat Dua Arah", caption: "Saling termuat dari dua arah melahirkan kesamaan mutlak" },
  { badge: "Babak 3 / 3 · Himpunan Bagian & Kuasa", formulaTag: "℘({a, b, c}) — 2³ = 8", heading: "℘({a, b, c}) — 2³ = 8 Himpunan Bagian", caption: "Setiap unsur punya dua pilihan (masuk atau tidak), menghasilkan 8 himpunan bagian", items: ["∅", "{a}", "{b}", "{c}", "{a,b}", "{a,c}", "{b,c}", "{a,b,c}"] },
];

export function SubsetsComposition({ scenes, sceneLabels }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const active = pickScene(scenes, sceneLabels, scene - 1, DEFAULTS[scene - 1]);
  const s1Pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2Align = interpolate(Math.max(0, frame - 110), [15, 75], [95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const revealed = Math.min(8, Math.floor(Math.max(0, frame - 220) / 11) + 1);
  const subsets = active.items ?? DEFAULTS[2].items!;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e171f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} badgeColor="#49B6C6" tagColor="#EBC163" tagBorder="rgba(235,193,99,0.3)" />

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="430" cy="170" r="142" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="3" />
            <text x="585" y="68" fill="#49B6C6" fontSize="22" fontWeight="bold">B = {"{a, b, c}"}</text>
            <g transform={`translate(390, 170) scale(${s1Pulse})`}>
              <circle r="78" fill="rgba(240,100,73,0.2)" stroke="#F06449" strokeWidth="3" />
              <circle cx="-24" cy="4" r="20" fill="#F06449" /><text x="-24" y="11" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">a</text>
              <circle cx="24" cy="4" r="20" fill="#EBC163" /><text x="24" y="11" textAnchor="middle" fill="#111" fontSize="22" fontWeight="bold">b</text>
              <text x="0" y="-92" textAnchor="middle" fill="#F06449" fontSize="20" fontWeight="bold">A = {"{a, b}"}</text>
            </g>
            <circle cx="515" cy="174" r="20" fill="#49B6C6" /><text x="515" y="181" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">c</text>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={430 - s2Align} cy="168" r="106" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="3" />
            <circle cx={430 + s2Align} cy="168" r="106" fill="rgba(73,182,198,0.18)" stroke="#49B6C6" strokeWidth="3" />
            <text x="430" y="178" textAnchor="middle" fill="#FFF" fontSize="34" fontWeight="bold">{s2Align < 12 ? "A = B" : "A ⊆ B ∧ B ⊆ A"}</text>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 3 && (
          <div className="dark" style={{ width: "100%", "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 20, color: "#EBC163" }}>
              <RichMathText text={active.heading ?? ""} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              {subsets.map((label, idx) => (
                <div key={label} style={{ padding: "20px 12px", borderRadius: 16, textAlign: "center", fontSize: 22, fontWeight: "bold", backgroundColor: idx < revealed ? "rgba(73,182,198,0.22)" : "rgba(255,255,255,0.04)", border: `2px solid ${idx < revealed ? "#49B6C6" : "rgba(255,255,255,0.12)"}`, opacity: idx < revealed ? 1 : 0.25, transform: idx < revealed ? "scale(1)" : "scale(0.92)" }}>
                  {label}
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", fontSize: 16, marginTop: 16, color: "rgba(246,240,228,0.85)" }}>
              <RichMathText text={active.caption} />
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
