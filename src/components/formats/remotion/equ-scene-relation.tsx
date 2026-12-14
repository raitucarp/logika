"use client";

import React from "react";
import { join, map, range, round, split, toNumber } from "lodash-es";
import { grow } from "./prop-scene-kit";
import { EQU_VIEW, HUE, type EquSceneProps } from "./equ-scene-kit";

const ROWS = 4;
const rowY = (i: number) => 92 + i * 42;
const SUBS = "₀₁₂₃₄₅₆₇₈₉";
/** A member name with a subscript index, e.g. t₃. */
const named = (prefix: string, i: number) => `${prefix}${join(map(split(String(i), ""), (d) => SUBS[toNumber(d)]), "")}`;

function Column({ x, prefix, caption, opacity = 1 }: { x: number; prefix: string; caption: string; opacity?: number }) {
  return (
    <g opacity={round(opacity, 2)}>
      <text x={x} y={66} textAnchor="middle" fill={HUE.gold} fontSize="17" fontWeight="bold">{caption}</text>
      {map(range(ROWS), (i) => (
        <g key={i}>
          <rect x={x - 22} y={rowY(i) - 14} width={44} height={28} rx={14} fill="rgba(246,240,228,0.14)" stroke={HUE.muted} />
          <text x={x} y={rowY(i) + 6} textAnchor="middle" fill={HUE.ink} fontSize="16" fontWeight="bold">{named(prefix, i + 1)}</text>
        </g>
      ))}
    </g>
  );
}

/** Cords from column x1 to column x2, row i to row i, arrowheads at the x2 end. */
function Cords({ x1, x2, opacity, gold = false }: { x1: number; x2: number; opacity: number; gold?: boolean }) {
  if (opacity <= 0) return null;
  const dir = x2 > x1 ? 1 : -1;
  return (
    <g opacity={round(opacity, 2)}>
      {map(range(ROWS), (i) => (
        <line key={i} x1={x1 + dir * 24} y1={rowY(i)} x2={x2 - dir * 28} y2={rowY(i)} stroke={gold ? HUE.gold : HUE.teal} strokeWidth="2.5" markerEnd={`url(#${gold ? "equArrowGold" : "equArrow"})`} />
      ))}
    </g>
  );
}

/**
 * Babak 2: three properties from one dulang. Id lays every guest against himself; f's cords turn round into f⁻¹;
 * f and g chained become g ∘ f from the guests straight to the bowls.
 */
export function RelationScene({ frame, t }: EquSceneProps) {
  const tp = t.guestPrefix ?? "t";
  const pp = t.platePrefix ?? "p";
  const kp = t.bowlPrefix ?? "k";
  const flip = grow(frame, 56, 66);
  const chain = grow(frame, 86, 96);
  return (
    <svg viewBox={EQU_VIEW} style={{ width: "100%", height: "100%" }}>
      <defs>
        {map([["equArrow", HUE.teal], ["equArrowGold", HUE.gold]], ([id, fill]) => (
          <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={fill} />
          </marker>
        ))}
      </defs>
      <g opacity={grow(frame, 2, 10)}>
        <text x={150} y={30} textAnchor="middle" fill={HUE.ink} fontSize="18" fontWeight="bold">{t.reflTitle}</text>
        <Column x={70} prefix={tp} caption={t.guestsName} />
        <Column x={230} prefix={tp} caption={t.guestsName} />
        <Cords x1={70} x2={230} opacity={grow(frame, 8, 26)} />
        <text x={150} y={292} textAnchor="middle" fill={HUE.teal} fontSize="16" fontWeight="bold" opacity={grow(frame, 22, 30)}>{t.reflLine}</text>
      </g>
      <g opacity={grow(frame, 32, 40)}>
        <text x={440} y={30} textAnchor="middle" fill={HUE.ink} fontSize="18" fontWeight="bold">{t.symTitle}</text>
        <Column x={360} prefix={tp} caption={t.guestsName} />
        <Column x={520} prefix={pp} caption={t.platesName} />
        <Cords x1={360} x2={520} opacity={grow(frame, 38, 50) * (1 - flip)} />
        <Cords x1={520} x2={360} opacity={flip} />
        <text x={440} y={292} textAnchor="middle" fill={HUE.teal} fontSize="16" fontWeight="bold" opacity={flip}>{t.symLine}</text>
      </g>
      <g opacity={grow(frame, 68, 76)}>
        <text x={730} y={30} textAnchor="middle" fill={HUE.ink} fontSize="18" fontWeight="bold">{t.transTitle}</text>
        <Column x={620} prefix={tp} caption={t.guestsName} />
        <Column x={730} prefix={pp} caption={t.platesName} opacity={1 - chain * 0.75} />
        <Column x={840} prefix={kp} caption={t.bowlsName} />
        <Cords x1={620} x2={730} opacity={grow(frame, 72, 80) * (1 - chain)} />
        <Cords x1={730} x2={840} opacity={grow(frame, 76, 84) * (1 - chain)} />
        <Cords x1={620} x2={840} opacity={chain} gold />
        <text x={730} y={292} textAnchor="middle" fill={HUE.gold} fontSize="16" fontWeight="bold" opacity={chain}>{t.transLine}</text>
      </g>
    </svg>
  );
}
