"use client";

import React from "react";
import { match } from "ts-pattern";
import { filter, flatMap, map, range, split, trim } from "lodash-es";
import { FULL_SIZE, type ActProps, STAGE_INK, type StageLabels } from "./stage-kit";

const CORAL = STAGE_INK.coral;
const GOLD = STAGE_INK.gold;
const INK = STAGE_INK.cream;

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

const REL_SET_PAIRS_SCENE = {
  verdictText: { textAnchor: "middle", fontSize: "14", fontWeight: "bold" },
  cardBox: { rx: "12", strokeWidth: "2" },
  pairText: { textAnchor: "middle", fill: INK, fontSize: "18", fontWeight: "bold" },
  passedBox: { width: "86", height: "42", rx: "12", fill: CORAL },
  passedText: { x: "43", y: "27", textAnchor: "middle", fill: "#fff", fontSize: "18", fontWeight: "bold" },
  summary: { transform: "translate(430, 304)" },
  summaryPlate: { x: "-230", y: "-24", width: "460", height: "40", rx: "20", fill: "rgba(15,23,42,0.75)", stroke: "rgba(235,193,99,0.55)" },
  summaryText: { y: "4", textAnchor: "middle", fill: GOLD, fontSize: "19", fontWeight: "bold" },
  canvas: { viewBox: "0 0 860 330", style: FULL_SIZE },
  poolTitle: { x: "214", y: "26", textAnchor: "middle", fill: GOLD, fontSize: "17", fontWeight: "bold" },
  rule: { transform: "translate(440, 150)" },
  ruleArrow: { d: "M0 0 H34 M26 -8 L36 0 L26 8", stroke: GOLD, strokeWidth: "3", fill: "none", strokeLinecap: "round" },
  ruleText: { x: "18", y: "-16", textAnchor: "middle", fill: GOLD, fontSize: "16", fontWeight: "bold" },
  bag: {
    x: "500",
    y: "36",
    width: "320",
    height: "230",
    rx: "26",
    fill: "rgba(240,100,73,0.08)",
    stroke: CORAL,
    strokeWidth: "2.5",
    strokeDasharray: "8 6",
  },
  bagTitle: { x: "660", y: "26", textAnchor: "middle", fill: CORAL, fontSize: "17", fontWeight: "bold" },
} as const;

interface PairCardsProps {
  readonly pairs: { i: number; j: number; idx: number; isPassing: boolean }[];
  readonly cursor: number;
  readonly n: number;
  readonly setA: string[];
  readonly t: StageLabels;
}

/** The pairs of A × A, tested one after another by the rule. */
function PairCards({ pairs, cursor, n, setA, t }: PairCardsProps) {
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
    const verdictText = { x: x + chipW - 14, y: y + 12 };
    const cardVerdict = isDone ? (
      <text {...verdictText} {...REL_SET_PAIRS_SCENE.verdictText} fill={verdictFill}>
        {verdictMark}
      </text>
    ) : null;
    const cardBoxWidth = chipW - 6;
    const pairText = { x: x + (chipW - 6) / 2, y: y + 28 };
    return (
      <g key={idx} opacity={cardOpacity}>
        <rect x={x} y={y} width={cardBoxWidth} height={chipH} {...REL_SET_PAIRS_SCENE.cardBox} fill={fill} stroke={cardStroke} />
        <text {...pairText} {...REL_SET_PAIRS_SCENE.pairText}>
          {`⟨${setA[i]}, ${setA[j]}⟩`}
        </text>
        {cardVerdict}
      </g>
    );
  });
  return <>{pairCards}</>;
}

interface PassedCardsProps {
  readonly setA: string[];
  readonly pairs: { i: number; j: number; idx: number; isPassing: boolean }[];
  readonly cursor: number;
}

/** The pairs that passed the rule, gathered in the bag R. */
function PassedCards({ setA, pairs, cursor }: PassedCardsProps) {
  const passed = filter(pairs, ({ isPassing, idx }) => isPassing && idx < cursor);
  const passedCards = map(passed, ({ idx, i, j }, k) => {
    const passedCardTransform = `translate(${528 + (k % 3) * 98}, ${62 + Math.floor(k / 3) * 58})`;
    return (
      <g key={idx} transform={passedCardTransform}>
        <rect {...REL_SET_PAIRS_SCENE.passedBox} />
        <text {...REL_SET_PAIRS_SCENE.passedText}>{`⟨${setA[i]}, ${setA[j]}⟩`}</text>
      </g>
    );
  });
  return <>{passedCards}</>;
}

/** Babak 1: every pair of A² is tested against "n < m"; the ones that pass drop into the bag R. */
export function RelSetPairsScene({ frame, t }: ActProps) {
  const setA = parseList(t.setA);
  const n = setA.length;
  const pairs = flatMap(range(n), (i) => map(range(n), (j) => ({ i, j, idx: i * n + j, isPassing: i < j })));
  const cursor = Math.max(0, Math.floor((frame - 10) / 5));

  const summaryBadge =
    cursor >= pairs.length ? (
      <g {...REL_SET_PAIRS_SCENE.summary}>
        <rect {...REL_SET_PAIRS_SCENE.summaryPlate} />
        <text {...REL_SET_PAIRS_SCENE.summaryText}>{t.iffLine}</text>
      </g>
    ) : null;
  return (
    <svg {...REL_SET_PAIRS_SCENE.canvas}>
      <text {...REL_SET_PAIRS_SCENE.poolTitle}>{t.poolTitle}</text>
      <PairCards pairs={pairs} cursor={cursor} n={n} setA={setA} t={t} />

      <g {...REL_SET_PAIRS_SCENE.rule}>
        <path {...REL_SET_PAIRS_SCENE.ruleArrow} />
        <text {...REL_SET_PAIRS_SCENE.ruleText}>{t.ruleText}</text>
      </g>

      <rect {...REL_SET_PAIRS_SCENE.bag} />
      <text {...REL_SET_PAIRS_SCENE.bagTitle}>{t.bagTitle}</text>
      <PassedCards setA={setA} pairs={pairs} cursor={cursor} />

      {summaryBadge}
    </svg>
  );
}
