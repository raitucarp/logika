"use client";

import React from "react";
import { match } from "ts-pattern";
import { filter, flatMap, map, range, split, trim } from "lodash-es";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const CORAL = "#F06449";
const GOLD = "#EBC163";
const INK = "#F6F0E4";

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

/** Babak 1: every pair of A² is tested against "n < m"; the ones that pass drop into the bag R. */
export function RelSetPairsScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const n = setA.length;
  const pairs = flatMap(range(n), (i) => map(range(n), (j) => ({ i, j, idx: i * n + j, isPassing: i < j })));
  const cursor = Math.max(0, Math.floor((frame - 10) / 5));
  const passed = filter(pairs, ({ isPassing, idx }) => isPassing && idx < cursor);
  const chipW = 84;
  const chipH = 44;

  const pairCards = map(pairs, ({ idx, isPassing, i, j }) => {
    const isDone = idx < cursor;
    const isLive = idx === cursor;
    const x = 44 + (idx % n) * (chipW + 2);
    const y = 42 + Math.floor(idx / n) * (chipH + 8);
    const fill = match({ isDone, isPassing, isLive })
      .with({ isDone: true, isPassing: true }, () => "rgba(240,100,73,0.85)")
      .with({ isLive: true }, () => "rgba(235,193,99,0.22)")
      .otherwise(() => "rgba(255,255,255,0.05)");
    const cardOpacity = isDone && !isPassing ? 0.35 : 1;
    const cardStroke = isLive ? GOLD : "rgba(255,255,255,0.22)";
    const verdictFill = isPassing ? GOLD : "#94a3b8";
    const verdictMark = isPassing ? t.passMark : t.failMark;
    const cardVerdict = isDone ? (
      <text x={x + chipW - 14} y={y + 12} textAnchor="middle" fill={verdictFill} fontSize="14" fontWeight="bold">
        {verdictMark}
      </text>
    ) : null;
    return (
      <g key={idx} opacity={cardOpacity}>
        <rect x={x} y={y} width={chipW - 6} height={chipH} rx="12" fill={fill} stroke={cardStroke} strokeWidth="2" />
        <text x={x + (chipW - 6) / 2} y={y + 28} textAnchor="middle" fill={INK} fontSize="18" fontWeight="bold">
          {`⟨${setA[i]}, ${setA[j]}⟩`}
        </text>
        {cardVerdict}
      </g>
    );
  });
  const passedCards = map(passed, ({ idx, i, j }, k) => (
    <g key={idx} transform={`translate(${528 + (k % 3) * 98}, ${62 + Math.floor(k / 3) * 58})`}>
      <rect width="86" height="42" rx="12" fill={CORAL} />
      <text x="43" y="27" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">{`⟨${setA[i]}, ${setA[j]}⟩`}</text>
    </g>
  ));
  const summaryBadge = cursor >= pairs.length ? (
    <g transform="translate(430, 304)">
      <rect x="-230" y="-24" width="460" height="40" rx="20" fill="rgba(15,23,42,0.75)" stroke="rgba(235,193,99,0.55)" />
      <text y="4" textAnchor="middle" fill={GOLD} fontSize="19" fontWeight="bold">{t.iffLine}</text>
    </g>
  ) : null;
  return (
    <svg viewBox="0 0 860 330" style={FULL_SIZE}>
      <text x="214" y="26" textAnchor="middle" fill={GOLD} fontSize="17" fontWeight="bold">{t.poolTitle}</text>
      {pairCards}

      <g transform="translate(440, 150)">
        <path d="M0 0 H34 M26 -8 L36 0 L26 8" stroke={GOLD} strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="18" y="-16" textAnchor="middle" fill={GOLD} fontSize="16" fontWeight="bold">{t.ruleText}</text>
      </g>

      <rect x="500" y="36" width="320" height="230" rx="26" fill="rgba(240,100,73,0.08)" stroke={CORAL} strokeWidth="2.5" strokeDasharray="8 6" />
      <text x="660" y="26" textAnchor="middle" fill={CORAL} fontSize="17" fontWeight="bold">{t.bagTitle}</text>
      {passedCards}

      {summaryBadge}
    </svg>
  );
}
