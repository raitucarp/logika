"use client";

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";

export function SubsetsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const s1Pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2Align = interpolate(Math.max(0, frame - 110), [15, 75], [95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const revealed = Math.min(8, Math.floor(Math.max(0, frame - 220) / 11) + 1);
  const subsets = ["∅", "{a}", "{b}", "{c}", "{a,b}", "{a,c}", "{b,c}", "{a,b,c}"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0e171f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", color: "#49B6C6", fontWeight: 700 }}>Babak {scene} / 3 · Himpunan Bagian & Kuasa</div>
        <div style={{ fontSize: 14, fontFamily: "monospace", color: "#EBC163", background: "rgba(15,23,42,0.7)", padding: "6px 14px", borderRadius: 99, border: "1px solid rgba(235,193,99,0.3)" }}>|℘(A)| = 2ⁿ</div>
      </div>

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
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="22">A ⊆ B ↔ (∀x ∈ A) x ∈ B</text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={430 - s2Align} cy="168" r="106" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="3" />
            <circle cx={430 + s2Align} cy="168" r="106" fill="rgba(73,182,198,0.18)" stroke="#49B6C6" strokeWidth="3" />
            <text x="430" y="178" textAnchor="middle" fill="#FFF" fontSize="34" fontWeight="bold">{s2Align < 12 ? "A = B" : "A ⊆ B ∧ B ⊆ A"}</text>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21">Saling termuat dari dua arah melahirkan kesamaan mutlak</text>
          </svg>
        )}

        {scene === 3 && (
          <div style={{ width: "100%" }}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 22, color: "#EBC163" }}>℘({"{a, b, c}"}) — 2³ = 8 Himpunan Bagian</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              {subsets.map((label, idx) => (
                <div key={label} style={{ padding: "20px 12px", borderRadius: 16, textAlign: "center", fontSize: 22, fontWeight: "bold", backgroundColor: idx < revealed ? "rgba(73,182,198,0.22)" : "rgba(255,255,255,0.04)", border: `2px solid ${idx < revealed ? "#49B6C6" : "rgba(255,255,255,0.12)"}`, opacity: idx < revealed ? 1 : 0.25, transform: idx < revealed ? "scale(1)" : "scale(0.92)" }}>
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
