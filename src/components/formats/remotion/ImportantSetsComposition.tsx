"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export function ImportantSetsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const ringReveal = Math.min(4, Math.floor((frame % 110) / 22) + 1);
  const strReveal = Math.min(7, Math.floor(((frame - 110) % 110) / 14) + 1);
  const strings = ["Λ", "0", "1", "00", "01", "10", "11"];
  const streamShift = (frame - 220) * 3;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 20% 20%, #1c2c38 0%, #0d161f 75%)", color: "#F6F0E4", fontFamily: "system-ui, sans-serif", padding: 44, justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: "#EBC163", fontWeight: 700 }}>BEBERAPA HIMPUNAN PENTING · BABAK {scene}/3</div>
        <div style={{ fontSize: 14, color: "rgba(246,240,228,0.65)" }}>{scene === 1 ? "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ" : scene === 2 ? "Untai Berhingga 𝔹*" : "Barisan Tak Hingga A^ω"}</div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            {ringReveal >= 4 && (<><rect x="40" y="24" width="780" height="284" rx="34" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" /><text x="68" y="60" fill="#49B6C6" fontSize="22" fontWeight="bold">ℝ · Bilangan Real (√2, π)</text></>)}
            {ringReveal >= 3 && (<><rect x="96" y="76" width="668" height="214" rx="28" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" /><text x="124" y="110" fill="#EBC163" fontSize="22" fontWeight="bold">ℚ · Rasional (1/2, -5/4)</text></>)}
            {ringReveal >= 2 && (<><rect x="156" y="128" width="548" height="144" rx="22" fill="rgba(104,184,138,0.16)" stroke="#68B88A" strokeWidth="3" /><text x="184" y="160" fill="#68B88A" fontSize="22" fontWeight="bold">ℤ · Bulat (..., -2, -1, 0, 1, 2, ...)</text></>)}
            <rect x="220" y="178" width="420" height="76" rx="18" fill="rgba(240,100,73,0.22)" stroke="#F06449" strokeWidth="3" />
            <text x="430" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">ℕ = {"{0, 1, 2, 3, ...}"}</text>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="20">Empat lapisan bilangan bersarang ketat: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ</text>
          </svg>
        )}

        {scene === 2 && (
          <div style={{ width: "100%" }}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 24, color: "#EBC163" }}>Untai Biner 𝔹* = {"{Λ, 0, 1, 00, 01, 10, 11, ...}"}</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
              {strings.map((s, idx) => (
                <div key={s} style={{ minWidth: 96, padding: "20px 16px", borderRadius: 16, textAlign: "center", backgroundColor: idx < strReveal ? "rgba(240,100,73,0.22)" : "rgba(255,255,255,0.05)", border: `2px solid ${idx < strReveal ? "#F06449" : "rgba(255,255,255,0.14)"}`, opacity: idx < strReveal ? 1 : 0.25 }}>
                  <div style={{ fontSize: 28, fontWeight: "bold" }}>{s}</div>
                  <div style={{ fontSize: 13, color: "#EBC163", marginTop: 6 }}>len = {s === "Λ" ? 0 : s.length}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <text x="430" y="76" textAnchor="middle" fill="#EBC163" fontSize="24" fontWeight="bold">Barisan Tak Hingga (A^ω): Pita Simbol Tanpa Akhir</text>
            <rect x="40" y="128" width="780" height="96" rx="20" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="2.5" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
              const x = 90 + ((i * 82 - (streamShift % 82) + 82) % 740);
              return (<g key={i}><circle cx={x} cy="176" r="28" fill={i % 2 === 0 ? "#F06449" : "#49B6C6"} /><text x={x} y="184" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="bold">{i % 2 === 0 ? "0" : "1"}</text></g>);
            })}
            <text x="430" y="294" textAnchor="middle" fill="#F6F0E4" fontSize="20">a₁ a₂ a₃ a₄ ... terus mengalir tanpa ujung di 𝔹^ω</text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
