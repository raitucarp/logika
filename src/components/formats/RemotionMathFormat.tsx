"use client";

import React, { useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { GiFilmProjector } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

/* Quanta-inspired Editorial Coordinate Grid + Glow Defs */
function StageBackdropSvg() {
  return (
    <svg
      viewBox="0 0 960 540"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      <defs>
        <pattern id="qGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
        </pattern>
        <radialGradient id="qAuraA" cx="20%" cy="25%" r="55%">
          <stop offset="0%" stopColor="rgba(240,100,73,0.2)" />
          <stop offset="100%" stopColor="rgba(240,100,73,0)" />
        </radialGradient>
        <radialGradient id="qAuraB" cx="80%" cy="75%" r="55%">
          <stop offset="0%" stopColor="rgba(73,182,198,0.2)" />
          <stop offset="100%" stopColor="rgba(73,182,198,0)" />
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#qGrid)" />
      <rect width="960" height="540" fill="url(#qAuraA)" />
      <rect width="960" height="540" fill="url(#qAuraB)" />
    </svg>
  );
}

function ExtensionalityComposition() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;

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
    <AbsoluteFill
      style={{
        backgroundColor: "#0d131d",
        color: "#F6F0E4",
        fontFamily: "Georgia, serif",
        padding: "32px 42px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <StageBackdropSvg />

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", color: "#EBC163", fontWeight: 700 }}>
          Babak {scene} / 3 · Ekstensionalitas
        </div>
        <div style={{ fontSize: 14, fontFamily: "monospace", color: "#5EEAD4", background: "rgba(15,23,42,0.7)", padding: "6px 14px", borderRadius: 99, border: "1px solid rgba(94,234,212,0.28)" }}>
          A = B  ↔  ∀x (x ∈ A ↔ x ∈ B)
        </div>
      </div>

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            {/* Left Vessel A */}
            <circle cx="245" cy="175" r="118" fill="rgba(240,100,73,0.1)" stroke="#F06449" strokeWidth="2.5" />
            <text x="245" y="42" textAnchor="middle" fill="#F06449" fontSize="18" fontWeight="bold">Wadah A: {"{a, a, b}"}</text>
            {/* Right Vessel B */}
            <circle cx="615" cy="175" r="118" fill="rgba(73,182,198,0.1)" stroke="#49B6C6" strokeWidth="2.5" />
            <text x="615" y="42" textAnchor="middle" fill="#49B6C6" fontSize="18" fontWeight="bold">Wadah B: {"{b, a}"}</text>

            {/* Luminous Bezier Equivalence Arcs */}
            <path
              d="M 215 150 Q 430 45 645 198"
              fill="none"
              stroke="#EBC163"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              opacity={arcGlow}
            />
            <path
              d="M 275 205 Q 430 305 585 150"
              fill="none"
              stroke="#49B6C6"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              opacity={arcGlow}
            />

            {/* Elements in A */}
            <g transform="translate(215, 150)">
              <circle r="30" fill="#F06449" />
              <text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">a</text>
            </g>
            {/* Duplicate a collapsing smoothly into a */}
            <g transform={`translate(${275 - s1Collapse * 60}, ${110 + s1Collapse * 40})`} opacity={dupFade}>
              <circle r="26" fill="#F06449" stroke="#F6F0E4" strokeDasharray="4 4" strokeWidth="2" />
              <text textAnchor="middle" dy="8" fill="#FFF" fontSize="20">a</text>
            </g>
            <g transform="translate(275, 205)">
              <circle r="30" fill="#49B6C6" />
              <text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">b</text>
            </g>

            {/* Elements in B (reversed order!) */}
            <g transform="translate(585, 150)">
              <circle r="30" fill="#49B6C6" />
              <text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">b</text>
            </g>
            <g transform="translate(645, 198)">
              <circle r="30" fill="#F06449" />
              <text textAnchor="middle" dy="8" fill="#FFF" fontSize="24" fontWeight="bold">a</text>
            </g>

            {/* Central Verdict Badge */}
            <g transform="translate(430, 175)" opacity={arcGlow}>
              <rect x="-46" y="-22" width="92" height="44" rx="22" fill="#1f5c6e" stroke="#EBC163" strokeWidth="2" />
              <text textAnchor="middle" dy="7" fill="#FFF" fontSize="20" fontWeight="bold">A = B</text>
            </g>

            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21">
              Duplikat melebur · Urutan tak berpengaruh · Pasangan unsur cocok 2 arah
            </text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            {/* Funnel / Sieve Graphic */}
            <polygon points="150,120 710,120 560,185 300,185" fill="rgba(235,193,99,0.12)" stroke="#EBC163" strokeWidth="2.5" />
            <text x="430" y="102" textAnchor="middle" fill="#EBC163" fontSize="18" fontWeight="bold">
              Saringan Sifat φ(x): bilangan bulat positif sempurna &lt; 10
            </text>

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

            {/* Collector Ring for {6} */}
            <g transform={`translate(490, 260) scale(${0.7 + ringPulse * 0.3})`}>
              <circle r="48" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" strokeDasharray="6 4" />
              <text x="72" y="6" fill="#5EEAD4" fontSize="16" fontFamily="monospace">1 + 2 + 3 = 6</text>
            </g>

            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="21">
              {"{6} = { x | x sempurna dan 0 < x < 10 }"}
            </text>
          </svg>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="430" cy="170" r={110 * haloScale} fill="rgba(235,193,99,0.08)" />
            <g transform={`translate(${430 - mergeDist}, 170)`}>
              <circle r="86" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" strokeDasharray="8 6" />
              <text textAnchor="middle" dy="-102" fill="#EBC163" fontSize="20">Wadah Kosong A</text>
            </g>
            <g transform={`translate(${430 + mergeDist}, 170)`}>
              <circle r="86" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" strokeDasharray="8 6" />
              <text textAnchor="middle" dy="118" fill="#49B6C6" fontSize="20">Wadah Kosong B</text>
            </g>
            <text x="430" y="186" textAnchor="middle" fill="#F6F0E4" fontSize="54" fontWeight="bold">
              ∅
            </text>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="20">
              Tiada satu pun unsur pembeda → A = B (Himpunan Kosong Tunggal)
            </text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}

function SubsetsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;

  const s1Pulse = interpolate(frame, [0, 50, 100], [1, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s2Local = Math.max(0, frame - 110);
  const s2Align = interpolate(s2Local, [15, 75], [95, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s3Local = Math.max(0, frame - 220);
  const revealed = Math.min(8, Math.floor(s3Local / 11) + 1);

  const subsets = ["∅", "{a}", "{b}", "{c}", "{a,b}", "{a,c}", "{b,c}", "{a,b,c}"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0e171f",
        color: "#F6F0E4",
        fontFamily: "Georgia, serif",
        padding: "32px 42px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <StageBackdropSvg />

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <div style={{ fontSize: 15, letterSpacing: "0.14em", textTransform: "uppercase", color: "#49B6C6", fontWeight: 700 }}>
          Babak {scene} / 3 · Himpunan Bagian & Kuasa
        </div>
        <div style={{ fontSize: 14, fontFamily: "monospace", color: "#EBC163", background: "rgba(15,23,42,0.7)", padding: "6px 14px", borderRadius: 99, border: "1px solid rgba(235,193,99,0.3)" }}>
          |℘(A)| = 2ⁿ
        </div>
      </div>

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="430" cy="170" r="142" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="3" />
            <text x="585" y="68" fill="#49B6C6" fontSize="22" fontWeight="bold">B = {"{a, b, c}"}</text>
            <g transform={`translate(390, 170) scale(${s1Pulse})`}>
              <circle r="78" fill="rgba(240,100,73,0.2)" stroke="#F06449" strokeWidth="3" />
              <circle cx="-24" cy="4" r="20" fill="#F06449" />
              <text x="-24" y="11" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">a</text>
              <circle cx="24" cy="4" r="20" fill="#EBC163" />
              <text x="24" y="11" textAnchor="middle" fill="#111" fontSize="22" fontWeight="bold">b</text>
              <text x="0" y="-92" textAnchor="middle" fill="#F06449" fontSize="20" fontWeight="bold">A = {"{a, b}"}</text>
            </g>
            <circle cx="515" cy="174" r="20" fill="#49B6C6" />
            <text x="515" y="181" textAnchor="middle" fill="#FFF" fontSize="22" fontWeight="bold">c</text>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="22">
              A ⊆ B  ↔  (∀x ∈ A) x ∈ B
            </text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={430 - s2Align} cy="168" r="106" fill="rgba(240,100,73,0.18)" stroke="#F06449" strokeWidth="3" />
            <circle cx={430 + s2Align} cy="168" r="106" fill="rgba(73,182,198,0.18)" stroke="#49B6C6" strokeWidth="3" />
            <text x="430" y="178" textAnchor="middle" fill="#FFF" fontSize="34" fontWeight="bold">
              {s2Align < 12 ? "A = B" : "A ⊆ B  ∧  B ⊆ A"}
            </text>
            <text x="430" y="340" textAnchor="middle" fill="#F6F0E4" fontSize="21">
              Saling termuat dari dua arah melahirkan kesamaan mutlak
            </text>
          </svg>
        )}

        {scene === 3 && (
          <div style={{ width: "100%" }}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 22, color: "#EBC163" }}>
              ℘({"{a, b, c}"}) — 2³ = 8 Himpunan Bagian
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              {subsets.map((label, idx) => (
                <div
                  key={label}
                  style={{
                    padding: "20px 12px",
                    borderRadius: 16,
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: "bold",
                    backgroundColor: idx < revealed ? "rgba(73,182,198,0.22)" : "rgba(255,255,255,0.04)",
                    border: `2px solid ${idx < revealed ? "#49B6C6" : "rgba(255,255,255,0.12)"}`,
                    opacity: idx < revealed ? 1 : 0.25,
                    transform: idx < revealed ? "scale(1)" : "scale(0.92)",
                  }}
                >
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

function ImportantSetsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const ringReveal = Math.min(4, Math.floor((frame % 110) / 22) + 1);
  const strReveal = Math.min(7, Math.floor(((frame - 110) % 110) / 14) + 1);
  const strings = ["Λ", "0", "1", "00", "01", "10", "11"];
  const streamShift = (frame - 220) * 3;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 20% 20%, #1c2c38 0%, #0d161f 75%)",
        color: "#F6F0E4",
        fontFamily: "system-ui, sans-serif",
        padding: 44,
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: "#EBC163", fontWeight: 700 }}>
          BEBERAPA HIMPUNAN PENTING · BABAK {scene}/3
        </div>
        <div style={{ fontSize: 14, color: "rgba(246,240,228,0.65)" }}>
          {scene === 1 ? "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ" : scene === 2 ? "Untai Berhingga 𝔹*" : "Barisan Tak Hingga A^ω"}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            {ringReveal >= 4 && (
              <>
                <rect x="40" y="24" width="780" height="284" rx="34" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="3" />
                <text x="68" y="60" fill="#49B6C6" fontSize="22" fontWeight="bold">ℝ · Bilangan Real (√2, π)</text>
              </>
            )}
            {ringReveal >= 3 && (
              <>
                <rect x="96" y="76" width="668" height="214" rx="28" fill="rgba(235,193,99,0.14)" stroke="#EBC163" strokeWidth="3" />
                <text x="124" y="110" fill="#EBC163" fontSize="22" fontWeight="bold">ℚ · Rasional (1/2, -5/4)</text>
              </>
            )}
            {ringReveal >= 2 && (
              <>
                <rect x="156" y="128" width="548" height="144" rx="22" fill="rgba(104,184,138,0.16)" stroke="#68B88A" strokeWidth="3" />
                <text x="184" y="160" fill="#68B88A" fontSize="22" fontWeight="bold">ℤ · Bulat (..., -2, -1, 0, 1, 2, ...)</text>
              </>
            )}
            <rect x="220" y="178" width="420" height="76" rx="18" fill="rgba(240,100,73,0.22)" stroke="#F06449" strokeWidth="3" />
            <text x="430" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="bold">
              ℕ = {"{0, 1, 2, 3, ...}"}
            </text>
            <text x="430" y="344" textAnchor="middle" fill="#F6F0E4" fontSize="20">
              Empat lapisan bilangan bersarang ketat: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ
            </text>
          </svg>
        )}

        {scene === 2 && (
          <div style={{ width: "100%" }}>
            <div style={{ textAlign: "center", fontSize: 22, marginBottom: 24, color: "#EBC163" }}>
              Untai Biner 𝔹* = {"{Λ, 0, 1, 00, 01, 10, 11, ...}"}
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
              {strings.map((s, idx) => (
                <div
                  key={s}
                  style={{
                    minWidth: 96,
                    padding: "20px 16px",
                    borderRadius: 16,
                    textAlign: "center",
                    backgroundColor: idx < strReveal ? "rgba(240,100,73,0.22)" : "rgba(255,255,255,0.05)",
                    border: `2px solid ${idx < strReveal ? "#F06449" : "rgba(255,255,255,0.14)"}`,
                    opacity: idx < strReveal ? 1 : 0.25,
                  }}
                >
                  <div style={{ fontSize: 28, fontWeight: "bold" }}>{s}</div>
                  <div style={{ fontSize: 13, color: "#EBC163", marginTop: 6 }}>
                    len = {s === "Λ" ? 0 : s.length}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <text x="430" y="76" textAnchor="middle" fill="#EBC163" fontSize="24" fontWeight="bold">
              Barisan Tak Hingga (A^ω): Pita Simbol Tanpa Akhir
            </text>
            <rect x="40" y="128" width="780" height="96" rx="20" fill="rgba(73,182,198,0.14)" stroke="#49B6C6" strokeWidth="2.5" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
              const x = 90 + ((i * 82 - (streamShift % 82) + 82) % 740);
              return (
                <g key={i}>
                  <circle cx={x} cy="176" r="28" fill={i % 2 === 0 ? "#F06449" : "#49B6C6"} />
                  <text x={x} y="184" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="bold">
                    {i % 2 === 0 ? "0" : "1"}
                  </text>
                </g>
              );
            })}
            <text x="430" y="294" textAnchor="middle" fill="#F6F0E4" fontSize="20">
              a₁ a₂ a₃ a₄ ... terus mengalir tanpa ujung di 𝔹^ω
            </text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}

function UnionsIntersectionsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const s1Progress = Math.min(1, frame / 50);
  const s2Shift = Math.sin(((frame - 110) / 30) * Math.PI) * 18;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 75% 25%, #192d35 0%, #0d161f 75%)",
        color: "#F6F0E4",
        fontFamily: "system-ui, sans-serif",
        padding: 44,
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: "#EBC163", fontWeight: 700 }}>
          GABUNGAN & IRISAN · BABAK {scene}/3
        </div>
        <div style={{ fontSize: 14, color: "rgba(246,240,228,0.65)" }}>
          {scene === 1 ? "Gabungan A ∪ B" : scene === 2 ? "Irisan A ∩ B & ⋃A / ⋂A" : "Selisih A \\ B vs B \\ A"}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={330 + s1Progress * 30} cy="168" r="112" fill="rgba(240,100,73,0.28)" stroke="#F06449" strokeWidth="3" />
            <circle cx={530 - s1Progress * 30} cy="168" r="112" fill="rgba(73,182,198,0.28)" stroke="#49B6C6" strokeWidth="3" />
            <text x="295" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">b, c</text>
            <text x="430" y="176" textAnchor="middle" fill="#EBC163" fontSize="30" fontWeight="bold">a</text>
            <text x="565" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">0, 1</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22">
              {"{a, b, c} ∪ {a, 0, 1} = {a, b, c, 0, 1}"} (tanpa duplikat)
            </text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={365 - s2Shift} cy="164" r="108" fill="rgba(240,100,73,0.12)" stroke="#F06449" strokeWidth="2.5" />
            <circle cx={495 + s2Shift} cy="164" r="108" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="2.5" />
            <circle cx="430" cy="164" r="46" fill="rgba(235,193,99,0.34)" stroke="#EBC163" strokeWidth="3" />
            <text x="430" y="173" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="bold">a, b</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="21">
              Hanya anggota di A sekaligus B yang lolos A ∩ B · Bila kosong: Saling Lepas (∅)
            </text>
          </svg>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="360" cy="164" r="110" fill="rgba(240,100,73,0.34)" stroke="#F06449" strokeWidth="3.5" />
            <circle cx="500" cy="164" r="110" fill="#0d161f" stroke="#49B6C6" strokeWidth="2.5" strokeDasharray="8 6" />
            <text x="308" y="174" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="bold">a</text>
            <text x="430" y="174" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="22">b, c (dibuang)</text>
            <text x="556" y="174" textAnchor="middle" fill="rgba(73,182,198,0.55)" fontSize="24">d</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22">
              {"A \\ B = {a}  ≠  B \\ A = {d}"} (pemotongan satu arah)
            </text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}

export function RemotionMathFormat({ topic }: { topic: TopicContent }) {
  const playerRef = useRef<PlayerRef>(null);
  const [selectedScene, setSelectedScene] = useState(0);

  const CompositionComponent =
    topic.slug === "ekstensionalitas"
      ? ExtensionalityComposition
      : topic.slug === "himpunan-penting"
      ? ImportantSetsComposition
      : topic.slug === "gabungan-dan-irisan"
      ? UnionsIntersectionsComposition
      : SubsetsComposition;

  function jumpToScene(idx: number) {
    setSelectedScene(idx);
    if (playerRef.current) {
      playerRef.current.seekTo(idx * 110 + 18);
      playerRef.current.play();
    }
  }

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-8">
      <header className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
          <GiFilmProjector className="h-4 w-4" /> Animasi Langkah demi Langkah
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
          {topic.animation.title}
        </h1>
        <p className="text-sm sm:text-base mt-2" style={{ color: "var(--ink-secondary)" }}>
          <RichMathText text={topic.animation.subtitle} />
        </p>
      </header>

      <div className="paper-card rounded-3xl overflow-hidden p-3 sm:p-5">
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <Player
            ref={playerRef}
            component={CompositionComponent}
            durationInFrames={330}
            compositionWidth={960}
            compositionHeight={540}
            fps={30}
            controls
            loop
            acknowledgeRemotionLicense
            style={{ width: "100%", aspectRatio: "16 / 9" }}
          />
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {topic.animation.sceneLabels.map((label, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToScene(idx)}
              className="rounded-2xl p-3.5 text-left transition-all cursor-pointer hover:-translate-y-0.5"
              style={{
                backgroundColor:
                  selectedScene === idx ? "var(--bg-elevated)" : "var(--bg-canvas)",
                border: `1.5px solid ${
                  selectedScene === idx ? "var(--accent-primary)" : "var(--border-hairline)"
                }`,
              }}
            >
              <div className="text-[11px] font-mono-code font-bold" style={{ color: "var(--accent-primary)" }}>
                Lompat ke Babak {idx + 1} · {idx * 3.6}s
              </div>
              <div className="text-xs font-semibold mt-1">
                <RichMathText text={label} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </article>
  );
}
