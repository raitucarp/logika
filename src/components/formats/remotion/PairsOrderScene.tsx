"use client";

import React from "react";
import { interpolate } from "remotion";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CORAL = "#F06449";
const TEAL = "#49B6C6";
const GOLD = "#EBC163";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function Token({ x, y, label, fill }: { readonly x: number; readonly y: number; readonly label: string; readonly fill: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r="30" fill={fill} />
      <text y="10" textAnchor="middle" fill="#fff" fontSize="30" fontWeight="bold">{label}</text>
    </g>
  );
}

/** Babak 1: swapping inside { } changes nothing; swapping inside ⟨ ⟩ makes a different pair. */
export function PairsOrderScene({ frame, t }: ActProps) {
  const swap = interpolate(frame, [28, 68], [0, 1], clamp);
  const lift = Math.sin(swap * Math.PI) * 46;
  const a = t.pairA ?? "";
  const b = t.pairB ?? "";
  const leftX = (from: number, to: number) => from + (to - from) * swap;
  const isSwapped = swap > 0.98;

  const verdictFill = isSwapped ? "rgba(240,100,73,0.18)" : "rgba(148,163,184,0.1)";
  const verdictStroke = isSwapped ? CORAL : "rgba(148,163,184,0.4)";
  const verdictTextFill = isSwapped ? CORAL : "rgba(246,240,228,0.6)";
  const verdict = isSwapped ? t.diffVerdict : t.waitVerdict;
  return (
    <svg viewBox="0 0 860 330" style={FULL_SIZE}>
      <g>
        <text x="215" y="34" textAnchor="middle" fill={GOLD} fontSize="20" fontWeight="bold">{t.unorderedTitle}</text>
        <text x="80" y="186" fill={GOLD} fontSize="120" fontWeight="300">{"{"}</text>
        <text x="312" y="186" fill={GOLD} fontSize="120" fontWeight="300">{"}"}</text>
        <Token x={leftX(165, 265)} y={150 - lift} label={a} fill={CORAL} />
        <Token x={leftX(265, 165)} y={150 + lift} label={b} fill={TEAL} />
        <rect x="120" y="248" width="190" height="40" rx="20" fill="rgba(94,234,212,0.16)" stroke="#5EEAD4" />
        <text x="215" y="275" textAnchor="middle" fill="#5EEAD4" fontSize="18" fontWeight="bold">{t.sameVerdict}</text>
      </g>

      <line x1="430" y1="40" x2="430" y2="300" stroke="rgba(148,163,184,0.25)" strokeDasharray="6 6" />

      <g>
        <text x="645" y="34" textAnchor="middle" fill={GOLD} fontSize="20" fontWeight="bold">{t.orderedTitle}</text>
        <text x="500" y="186" fill={GOLD} fontSize="110" fontWeight="300">⟨</text>
        <text x="752" y="186" fill={GOLD} fontSize="110" fontWeight="300">⟩</text>
        <text x="595" y="88" textAnchor="middle" fill={CORAL} fontSize="15" fontWeight="bold">{t.first}</text>
        <text x="695" y="88" textAnchor="middle" fill={TEAL} fontSize="15" fontWeight="bold">{t.second}</text>
        <rect x="560" y="112" width="70" height="76" rx="16" fill="none" stroke={CORAL} strokeDasharray="5 4" />
        <rect x="660" y="112" width="70" height="76" rx="16" fill="none" stroke={TEAL} strokeDasharray="5 4" />
        <Token x={leftX(595, 695)} y={150 - lift} label={a} fill={CORAL} />
        <Token x={leftX(695, 595)} y={150 + lift} label={b} fill={TEAL} />
        <rect
          x="550"
          y="248"
          width="190"
          height="40"
          rx="20"
          fill={verdictFill}
          stroke={verdictStroke}
        />
        <text x="645" y="275" textAnchor="middle" fill={verdictTextFill} fontSize="18" fontWeight="bold">
          {verdict}
        </text>
      </g>
    </svg>
  );
}
