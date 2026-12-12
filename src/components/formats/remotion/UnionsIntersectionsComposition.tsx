"use client";

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export function UnionsIntersectionsComposition() {
  const frame = useCurrentFrame();
  const scene = frame < 110 ? 1 : frame < 220 ? 2 : 3;
  const s1Progress = Math.min(1, frame / 50);
  const s2Shift = Math.sin(((frame - 110) / 30) * Math.PI) * 18;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 25%, #192d35 0%, #0d161f 75%)", color: "#F6F0E4", fontFamily: "system-ui, sans-serif", padding: 44, justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 15, letterSpacing: 2, textTransform: "uppercase", color: "#EBC163", fontWeight: 700 }}>GABUNGAN & IRISAN · BABAK {scene}/3</div>
        <div style={{ fontSize: 14, color: "rgba(246,240,228,0.65)" }}>{scene === 1 ? "Gabungan A ∪ B" : scene === 2 ? "Irisan A ∩ B & ⋃A / ⋂A" : "Selisih A \\ B vs B \\ A"}</div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {scene === 1 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={330 + s1Progress * 30} cy="168" r="112" fill="rgba(240,100,73,0.28)" stroke="#F06449" strokeWidth="3" />
            <circle cx={530 - s1Progress * 30} cy="168" r="112" fill="rgba(73,182,198,0.28)" stroke="#49B6C6" strokeWidth="3" />
            <text x="295" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">b, c</text>
            <text x="430" y="176" textAnchor="middle" fill="#EBC163" fontSize="30" fontWeight="bold">a</text>
            <text x="565" y="176" textAnchor="middle" fill="#fff" fontSize="28" fontWeight="bold">0, 1</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22">{"{a, b, c} ∪ {a, 0, 1} = {a, b, c, 0, 1}"} (tanpa duplikat)</text>
          </svg>
        )}

        {scene === 2 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx={365 - s2Shift} cy="164" r="108" fill="rgba(240,100,73,0.12)" stroke="#F06449" strokeWidth="2.5" />
            <circle cx={495 + s2Shift} cy="164" r="108" fill="rgba(73,182,198,0.12)" stroke="#49B6C6" strokeWidth="2.5" />
            <circle cx="430" cy="164" r="46" fill="rgba(235,193,99,0.34)" stroke="#EBC163" strokeWidth="3" />
            <text x="430" y="173" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="bold">a, b</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="21">Hanya anggota di A sekaligus B yang lolos A ∩ B · Bila kosong: Saling Lepas (∅)</text>
          </svg>
        )}

        {scene === 3 && (
          <svg viewBox="0 0 860 360" style={{ width: "100%", height: "100%" }}>
            <circle cx="360" cy="164" r="110" fill="rgba(240,100,73,0.34)" stroke="#F06449" strokeWidth="3.5" />
            <circle cx="500" cy="164" r="110" fill="#0d161f" stroke="#49B6C6" strokeWidth="2.5" strokeDasharray="8 6" />
            <text x="308" y="174" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="bold">a</text>
            <text x="430" y="174" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="22">b, c (dibuang)</text>
            <text x="556" y="174" textAnchor="middle" fill="rgba(73,182,198,0.55)" fontSize="24">d</text>
            <text x="430" y="336" textAnchor="middle" fill="#F6F0E4" fontSize="22">{"A \\ B = {a} ≠ B \\ A = {d}"} (pemotongan satu arah)</text>
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
