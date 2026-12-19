"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tre-scene-kit";
import { TwoWayPanel, arrowsOf, listOf, rows } from "./inv-scene-kit";
import { INV_VIEW } from "./inv-scene-kit-parts";
import { FULL_SIZE, type ActProps } from "./stage-kit";

const TEXT_X = 430;

const MEET_SCENE = {
  resultText: { x: TEXT_X, fill: TONE_HEX.base, fontSize: "24", fontWeight: "bold", fontStyle: "italic" },
  whyText: { x: TEXT_X + 12, fill: "rgba(246,240,228,0.75)", fontSize: "15" },
  panel: { uid: "inv-meet", x: 40, y: 40, width: 330, gap: 46 },
  gSwatch: { x: TEXT_X, y: 46, width: 14, height: 4, fill: TONE_HEX.gold },
  gText: { x: TEXT_X + 22, y: 52, fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
  hSwatch: { x: TEXT_X + 220, y: 46, width: 14, height: 4, fill: TONE_HEX.teal },
  hText: { x: TEXT_X + 242, y: 52, fill: TONE_HEX.teal, fontSize: "16", fontWeight: "bold" },
  verdict: { x: TEXT_X, y: 290, width: 400, tone: "gold" },
} as const;

/**
 * Babak 3: a bijective table with two ways back, Baso's g (a left inverse, gold) and Daeng Mappe's h
 * (a right inverse, teal). The teal arrows land exactly on the gold ones, and the chain of the proof says why:
 * g(y) = g(f(h(y))) because f(h(y)) = y, and g(f(h(y))) = h(y) because g(f(x)) = x. So g = h: one inverse, f⁻¹.
 */
export function MeetScene({ frame, t }: ActProps) {
  const signs = listOf(t, "bijSigns", "KA,NGKA,PA,MPA");
  const spellings = listOf(t, "bijSpellings", "ka,ngka,pa,mpa");
  const forth = t.bijForth ?? "KA>ka,NGKA>ngka,PA>pa,MPA>mpa";
  const back = t.bijBack ?? "ka>KA,ngka>NGKA,pa>PA,mpa>MPA";
  const gArrows = map(arrowsOf(back, frame, 18, 3), (a) => ({ ...a, tone: "gold" as const }));
  const hArrows = map(arrowsOf(back, frame, 40, 3), (a) => ({ ...a, tone: "teal" as const }));
  const lines = [
    { text: t.chainOne, why: t.chainOneWhy, at: 56 },
    { text: t.chainTwo, why: t.chainTwoWhy, at: 72 },
  ];
  const resultLines = map(lines, ({ at, text, why }, i) => {
    const resultRowOpacity = grow(frame, at, at + 8);
    const resultTextY = 112 + i * 76;
    const whyTextY = 140 + i * 76;
    return (
      <g key={i} opacity={resultRowOpacity}>
        <text {...MEET_SCENE.resultText} y={resultTextY}>
          {text}
        </text>
        <text {...MEET_SCENE.whyText} y={whyTextY}>
          {why}
        </text>
      </g>
    );
  });
  const panelForth = arrowsOf(forth, frame, 2, 3);
  const gGroupOpacity = grow(frame, 20, 28);
  const hGroupOpacity = grow(frame, 42, 50);
  const verdictP = grow(frame, 90, 100);
  return (
    <svg viewBox={INV_VIEW} style={FULL_SIZE}>
      <TwoWayPanel
        {...MEET_SCENE.panel}
        left={rows(signs)}
        right={rows(spellings)}
        forth={panelForth}
        back={[...gArrows, ...hArrows]}
        title={t.meetTitle}
        leftLabel={t.signsLabel}
        rightLabel={t.spellingsLabel}
      />
      <g opacity={gGroupOpacity}>
        <rect {...MEET_SCENE.gSwatch} />
        <text {...MEET_SCENE.gText}>{t.gLegend}</text>
      </g>
      <g opacity={hGroupOpacity}>
        <rect {...MEET_SCENE.hSwatch} />
        <text {...MEET_SCENE.hText}>{t.hLegend}</text>
      </g>
      {resultLines}
      <Stamp {...MEET_SCENE.verdict} text={t.meetStamp} p={verdictP} />
    </svg>
  );
}
