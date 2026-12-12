"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { StageBackdropSvg } from "./StageBackdropSvg";
import { StageHeader, SvgMathText, pickScene, type CompositionProps } from "./StageHeader";

const DEFAULTS = [
  { badge: "GABUNGAN & IRISAN · BABAK 1/3", formulaTag: "Gabungan A ∪ B", heading: "Menyatukan Dua Himpunan", caption: "{a, b, c} ∪ {a, 0, 1} = {a, b, c, 0, 1} (tanpa duplikat)" },
  { badge: "GABUNGAN & IRISAN · BABAK 2/3", formulaTag: "Irisan A ∩ B & ⋃A / ⋂A", heading: "Titik Temu & Saling Lepas", caption: "Hanya anggota di A sekaligus B yang lolos A ∩ B · Bila kosong: Saling Lepas (∅)" },
  { badge: "GABUNGAN & IRISAN · BABAK 3/3", formulaTag: "Selisih A \\ B vs B \\ A", heading: "Pemotongan Satu Arah", caption: "A \\ B = {a} ≠ B \\ A = {d} (pemotongan satu arah)" },
];

export function UnionsIntersectionsComposition({ scenes, sceneLabels }: CompositionProps) {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const active = pickScene(scenes, sceneLabels, scene - 1, DEFAULTS[scene - 1]);
  const s1Progress = Math.min(1, frame / 50);
  const s2Shift = Math.sin(((frame - 110) / 30) * Math.PI) * 18;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d161f", color: "#F6F0E4", fontFamily: "Georgia, serif", padding: "32px 42px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <StageBackdropSvg />
      <StageHeader badge={active.badge} formulaTag={active.formulaTag} />

      <div style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={330 + s1Progress * 30} cy="168" r="112" fill="rgba(240,100,73,0.28)" stroke="#F06449" strokeWidth="3" />
            <circle cx={530 - s1Progress * 30} cy="168" r="112" fill="rgba(73,182,198,0.28)" stroke="#49B6C6" strokeWidth="3" />
            <text x="295" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">b, c</text>
            <text x="430" y="176" textAnchor="middle" fill="#EBC163" fontSize="30" fontWeight="bold">a</text>
            <text x="565" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">0, 1</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={365 - s2Shift} cy="164" r="108" fill="rgba(240,100,73,0.12)" stroke="#F06449" strokeWidth="2.5" />
            <circle cx={495 + s2Shift} cy="164" r="108" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="2.5" />
            <circle cx="430" cy="164" r="46" fill="rgba(235,193,99,0.34)" stroke="#EBC163" strokeWidth="3" />
            <text x="430" y="173" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="bold">a, b</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="21"><SvgMathText text={active.caption} /></text>
          </svg>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="360" cy="164" r="110" fill="rgba(240,100,73,0.34)" stroke="#F06449" strokeWidth="3.5" />
            <circle cx="500" cy="164" r="110" fill="#0d161f" stroke="#49B6C6" strokeWidth="2.5" strokeDasharray="8 6" />
            <text x="308" y="174" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="bold">a</text>
            <text x="430" y="174" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="22">b, c (dibuang)</text>
            <text x="556" y="174" textAnchor="middle" fill="rgba(73,182,198,0.55)" fontSize="24">d</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22"><SvgMathText text={active.caption} /></text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
