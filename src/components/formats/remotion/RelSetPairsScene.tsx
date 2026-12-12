"use client";

import React from "react";
import { filter, flatMap, map, range, split, trim } from "lodash-es";

const CORAL = "#F06449";
const GOLD = "#EBC163";
const INK = "#F6F0E4";

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

/** Babak 1: every pair of A² is tested against "n < m"; the ones that pass drop into the bag R. */
export function RelSetPairsScene({ frame, t }: { frame: number; t: Record<string, string> }) {
  const setA = parseList(t.setA);
  const n = setA.length;
  const pairs = flatMap(range(n), (i) => map(range(n), (j) => ({ i, j, idx: i * n + j, pass: i < j })));
  const cursor = Math.max(0, Math.floor((frame - 10) / 5));
  const passed = filter(pairs, (p) => p.pass && p.idx < cursor);
  const chipW = 84;
  const chipH = 44;

  return (
    <svg viewBox="0 0 860 330" style={{ width: "100%", height: "100%" }}>
      <text x="214" y="26" textAnchor="middle" fill={GOLD} fontSize="17" fontWeight="bold">{t.poolTitle}</text>
      {map(pairs, (p) => {
        const done = p.idx < cursor;
        const live = p.idx === cursor;
        const x = 44 + (p.idx % n) * (chipW + 2);
        const y = 42 + Math.floor(p.idx / n) * (chipH + 8);
        const fill = done && p.pass ? "rgba(240,100,73,0.85)" : live ? "rgba(235,193,99,0.22)" : "rgba(255,255,255,0.05)";
        return (
          <g key={p.idx} opacity={done && !p.pass ? 0.35 : 1}>
            <rect x={x} y={y} width={chipW - 6} height={chipH} rx="12" fill={fill} stroke={live ? GOLD : "rgba(255,255,255,0.22)"} strokeWidth="2" />
            <text x={x + (chipW - 6) / 2} y={y + 28} textAnchor="middle" fill={INK} fontSize="18" fontWeight="bold">
              {`⟨${setA[p.i]}, ${setA[p.j]}⟩`}
            </text>
            {done && (
              <text x={x + chipW - 14} y={y + 12} textAnchor="middle" fill={p.pass ? GOLD : "#94a3b8"} fontSize="14" fontWeight="bold">
                {p.pass ? t.passMark : t.failMark}
              </text>
            )}
          </g>
        );
      })}

      <g transform="translate(440, 150)">
        <path d="M0 0 H34 M26 -8 L36 0 L26 8" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="18" y="-16" textAnchor="middle" fill={GOLD} fontSize="16" fontWeight="bold">{t.ruleText}</text>
      </g>

      <rect x="500" y="36" width="320" height="230" rx="26" fill="rgba(240,100,73,0.08)" stroke={CORAL} strokeWidth="2.5" strokeDasharray="8 6" />
      <text x="660" y="26" textAnchor="middle" fill={CORAL} fontSize="17" fontWeight="bold">{t.bagTitle}</text>
      {map(passed, (p, k) => (
        <g key={p.idx} transform={`translate(${528 + (k % 3) * 98}, ${62 + Math.floor(k / 3) * 58})`}>
          <rect width="86" height="42" rx="12" fill={CORAL} />
          <text x="43" y="27" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">{`⟨${setA[p.i]}, ${setA[p.j]}⟩`}</text>
        </g>
      ))}

      {cursor >= pairs.length && (
        <g transform="translate(430, 304)">
          <rect x="-230" y="-24" width="460" height="40" rx="20" fill="rgba(15,23,42,0.75)" stroke="rgba(235,193,99,0.55)" />
          <text y="4" textAnchor="middle" fill={GOLD} fontSize="19" fontWeight="bold">{t.iffLine}</text>
        </g>
      )}
    </svg>
  );
}
