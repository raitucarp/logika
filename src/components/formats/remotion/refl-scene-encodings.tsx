"use client";

import React from "react";
import { interpolate } from "remotion";
import { Chip, CLAMP, CORAL, CREAM, GOLD, Label, Stamp, STAGE, TEAL, type ReflSceneProps } from "./refl-scene-parts";

/** Outer box = the pair; the small box holds the lone entry, the wide box holds both. */
function PairBox({ cx, lone, both, color, reveal }: { readonly cx: number; readonly lone: string; readonly both: string; readonly color: string; readonly reveal: number }) {
  return (
    <g opacity={reveal} transform={`translate(${cx - 120}, 72)`}>
      <rect x="0" y="0" width="240" height="118" rx="22" fill="rgba(15,23,42,0.6)" stroke={color} strokeWidth="3" />
      <rect x="20" y="28" width="70" height="62" rx="14" fill="none" stroke={GOLD} strokeWidth="2.5" />
      <text x="55" y="70" textAnchor="middle" fill={CREAM} fontSize="28" fontWeight="bold">{lone}</text>
      <rect x="108" y="28" width="112" height="62" rx="14" fill="none" stroke={GOLD} strokeWidth="2.5" />
      <text x="164" y="70" textAnchor="middle" fill={CREAM} fontSize="28" fontWeight="bold">{both}</text>
    </g>
  );
}

const OVERLAY_STYLE: React.CSSProperties = { position: "absolute", inset: 0, width: 860, height: 330 };

/** Babak 1: ⟨1, 2⟩ and ‖1, 2‖ are different sets, yet both are read as 1 < 2. */
export function TwoEncodingsScene({ frame, t }: ReflSceneProps) {
  const first = t.first ?? "";
  const second = t.second ?? "";
  const both = `${first}, ${second}`;
  const boxes = interpolate(frame, [4, 26], [0, 1], CLAMP);
  const arrows = interpolate(frame, [32, 54], [0, 1], CLAMP);
  const reading = interpolate(frame, [52, 64], [0, 1], CLAMP);
  const stamp = interpolate(frame, [74, 90], [0, 1], CLAMP);
  const dash = 260 * (1 - arrows);

  return (
    <div style={STAGE}>
      <svg viewBox="0 0 860 330" style={OVERLAY_STYLE}>
        <PairBox cx={215} lone={first} both={both} color={CORAL} reveal={boxes} />
        <PairBox cx={645} lone={second} both={both} color={TEAL} reveal={boxes} />
        <path d="M215 224 Q236 262 370 268" stroke={CORAL} strokeWidth="3" fill="none" strokeDasharray="260" strokeDashoffset={dash} />
        <path d="M645 224 Q624 262 490 268" stroke={TEAL} strokeWidth="3" fill="none" strokeDasharray="260" strokeDashoffset={dash} />
      </svg>
      <Chip text={t.pairR ?? ""} x={215} y={34} color={CORAL} opacity={boxes} size={20} />
      <Chip text={t.pairS ?? ""} x={645} y={34} color={TEAL} opacity={boxes} size={20} />
      <Label text={t.ruleR ?? ""} x={215} y={200} color={CORAL} size={15} />
      <Label text={t.ruleS ?? ""} x={645} y={200} color={TEAL} size={15} />
      <Chip text={t.reading ?? ""} x={430} y={268} color={GOLD} opacity={reading} size={26} />
      <Stamp text={t.verdict ?? ""} x={430} y={130} amount={stamp} />
    </div>
  );
}
