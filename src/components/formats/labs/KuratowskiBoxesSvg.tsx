import React from "react";
import { uniq } from "lodash-es";
import { wordInk } from "./word-ink";

interface KuratowskiBoxesSvgProps {
  readonly first: string;
  readonly second: string;
  readonly outerLabel: string;
  readonly firstLabel: string;
  readonly secondLabel: string;
}

const CORAL = "#F06449";
const TEAL = "#0f766e";
const GOLD = "#D99B26";

function Token({ x, y, label, fill }: { readonly x: number; readonly y: number; readonly label: string; readonly fill: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="17" fill={fill} />
      <text x={x} y={y + 6} textAnchor="middle" fill="#fff" fontSize="17" fontWeight="bold">
        {label}
      </text>
    </g>
  );
}

/**
 * Wiener–Kuratowski pair drawn as nested boxes: the outer box holds {a} and {a, b}.
 * The first coordinate sits in BOTH inner boxes; the second only in the larger one.
 * When a = b the two inner boxes are the same set, so only one is drawn.
 */
export function KuratowskiBoxesSvg({ first, second, outerLabel, firstLabel, secondLabel }: KuratowskiBoxesSvgProps) {
  const isCollapsed = first === second;
  const bigMembers = uniq([first, second]);

  const firstBoxX = isCollapsed ? 160 : 40;
  const firstBoxWidth = isCollapsed ? 200 : 150;
  const firstLabelX = isCollapsed ? 260 : 115;
  const firstTokenX = isCollapsed ? 260 : 115;
  const secondTokens = bigMembers.map((m, idx) => {
    const secondTokenFill = idx === 0 ? CORAL : TEAL;
    return (
      <Token key={m} x={310 + idx * 90} y={114} label={m} fill={secondTokenFill} />
    );
  });
  const secondBox = !isCollapsed ? (
    <g>
      <rect x="230" y="62" width="250" height="104" rx="20" fill="rgba(15,118,110,0.1)" stroke={TEAL} strokeWidth="2.5" />
      <text x="355" y="54" textAnchor="middle" fill={wordInk(TEAL)} fontSize="12" fontWeight="bold">{secondLabel}</text>
      {secondTokens}
    </g>
  ) : null;
  return (
    <svg viewBox="0 0 520 200" className="h-auto max-h-52 w-full" role="img" aria-label={outerLabel}>
      <rect x="8" y="22" width="504" height="170" rx="26" fill="rgba(217,155,38,0.08)" stroke={GOLD} strokeWidth="2.5" />
      <text x="28" y="16" fill={wordInk(GOLD)} fontSize="13" fontWeight="bold">{outerLabel}</text>

      <rect
        x={firstBoxX}
        y="62"
        width={firstBoxWidth}
        height="104"
        rx="20"
        fill="rgba(240,100,73,0.12)"
        stroke={CORAL}
        strokeWidth="2.5"
      />
      <text x={firstLabelX} y="54" textAnchor="middle" fill={wordInk(CORAL)} fontSize="12" fontWeight="bold">
        {firstLabel}
      </text>
      <Token x={firstTokenX} y={114} label={first} fill={CORAL} />

      {secondBox}
    </svg>
  );
}
