"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RichMathText } from "@/components/RichMathText";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";

const DEFAULTS = [
  { badge: "BEBERAPA HIMPUNAN PENTING · BABAK 1/3", formulaTag: "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ", heading: "Empat Lapisan Bilangan", caption: "Empat lapisan bilangan bersarang ketat: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ" },
  { badge: "BEBERAPA HIMPUNAN PENTING · BABAK 2/3", formulaTag: "Untai Berhingga 𝔹*", heading: "Untai Biner 𝔹* = {Λ, 0, 1, 00, 01, 10, 11, ...}", caption: "Setiap untai berpanjang berhingga n, termasuk untai kosong Λ berpanjang 0", items: ["Λ", "0", "1", "00", "01", "10", "11"] },
  { badge: "BEBERAPA HIMPUNAN PENTING · BABAK 3/3", formulaTag: "Barisan Tak Hingga A^ω", heading: "Barisan Tak Hingga (A^ω): Pita Simbol Tanpa Akhir", caption: "a₁ a₂ a₃ a₄ ... terus mengalir tanpa ujung di 𝔹^ω" },
];

export function ImportantSetsComposition({ scenes, sceneLabels }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const active = pickScene(scenes, sceneLabels, scene - 1, DEFAULTS[scene - 1]);
  const ringReveal = Math.min(4, Math.floor((frame % 110) / 22) + 1);
  const strReveal = Math.min(7, Math.floor(((frame - 110) % 110) / 14) + 1);
  const strings = active.items ?? DEFAULTS[1].items!;
  const streamShift = (frame - 220) * 3;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d161f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} />

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            {ringReveal >= 4 && (<><rect x="40" y="24" width="780" height="284" rx="34" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" /><text x="68" y="60" fill="#49B6C6" fontSize="22" fontWeight="bold">ℝ · Bilangan Real (√2, π)</text></>)}
            {ringReveal >= 3 && (<><rect x="96" y="76" width="668" height="214" rx="28" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" /><text x="124" y="110" fill="#EBC163" fontSize="22" fontWeight="bold">ℚ · Rasional (1/2, -5/4)</text></>)}
            {ringReveal >= 2 && (<><rect x="156" y="128" width="548" height="144" rx="22" fill="rgba(104,184,138,0.16)" stroke="#68B88A" strokeWidth="3" /><text x="184" y="160" fill="#68B88A" fontSize="22" fontWeight="bold">ℤ · Bulat (..., -2, -1, 0, 1, 2, ...)</text></>)}
            <rect x="220" y="178" width="420" height="76" rx="18" fill="rgba(240,100,73,0.22)" stroke="#F06449" strokeWidth="3" />
            <text x="430" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">ℕ = {"{0, 1, 2, 3, ...}"}</text>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="20"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 2 && (
          <div className="dark" style={{ width: "100%", "--bg-elevated": "#13202e", "--border-hairline": "rgba(148,163,184,0.22)" } as React.CSSProperties}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 24, color: "#EBC163" }}>
              <RichMathText text={active.heading ?? ""} />
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
              {strings.map((s, idx) => (
                <div key={s} style={{ minWidth: 96, padding: "20px 16px", borderRadius: 16, textAlign: "center", backgroundColor: idx < strReveal ? "rgba(240,100,73,0.22)" : "rgba(255,255,255,0.05)", border: `2px solid ${idx < strReveal ? "#F06449" : "rgba(255,255,255,0.14)"}`, opacity: idx < strReveal ? 1 : 0.25 }}>
                  <div style={{ fontSize: 28, fontWeight: "bold" }}>{s}</div>
                  <div style={{ fontSize: 13, color: "#EBC163", marginTop: 6 }}>len = {s === "Λ" ? 0 : s.length}</div>
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", fontSize: 16, marginTop: 22, color: "rgba(246,240,228,0.85)" }}>
              <RichMathText text={active.caption} />
            </div>
          </div>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <text x="430" y="76" textAnchor="middle" fill="#EBC163" fontSize="24" fontWeight="bold"><SvgMathText text={active.heading ?? ""} /></text>
            <rect x="40" y="128" width="780" height="96" rx="20" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="2.5" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
              const x = 90 + ((i * 82 - (streamShift % 82) + 82) % 740);
              return (<g key={i}><circle cx={x} cy="176" r="28" fill={i % 2 === 0 ? "#F06449" : "#49B6C6"} /><text x={x} y="184" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="bold">{i % 2 === 0 ? "0" : "1"}</text></g>);
            })}
            <text x="430" y="294" textAnchor="middle" fill="#F6F0E4" fontSize="20"><SvgMathText text={active.caption} /></text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
