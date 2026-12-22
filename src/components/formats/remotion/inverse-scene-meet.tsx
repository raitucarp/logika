"use client";

import React from "react";
import { map } from "lodash-es";
import { TONE_HEX, grow } from "./prop-scene-kit-parts";
import { Stamp } from "./tree-scene-kit";
import { TwoWayPanel, arrowsOf, listOf, rows } from "./inverse-scene-kit";
import { INVERSE_VIEW } from "./inverse-scene-kit-parts";
import { FULL_SIZE, type ActionProps } from "./stage-kit";
import type { WayArrow } from "./inverse-scene-kit-parts";
import * as Drawing from "@/components/ui/Drawing";

interface RenderResultLineInput {
  at: number;
  text: string;
  why: string;
}

const TEXT_X = 430;

const MEET_SCENE = {
  resultText: { x: TEXT_X, fill: TONE_HEX.base, fontSize: "24", fontWeight: "bold", fontStyle: "italic" },
  whyText: { x: TEXT_X + 12, fill: "rgba(246,240,228,0.75)", fontSize: "15" },
  panel: { uniqueIdentifier: "inv-meet", x: 40, y: 40, width: 330, gap: 46 },
  secondSwatch: { x: TEXT_X, y: 46, width: 14, height: 4, fill: TONE_HEX.gold },
  secondText: { x: TEXT_X + 22, y: 52, fill: TONE_HEX.gold, fontSize: "16", fontWeight: "bold" },
  thirdSwatch: { x: TEXT_X + 220, y: 46, width: 14, height: 4, fill: TONE_HEX.teal },
  thirdText: { x: TEXT_X + 242, y: 52, fill: TONE_HEX.teal, fontSize: "16", fontWeight: "bold" },
  verdict: { x: TEXT_X, y: 290, width: 400, tone: "gold" },
} as const;

const createFirstInverseArrow = (arrow: WayArrow) => ({ ...arrow, tone: "gold" as const });
const createHeightArrow = (arrow: WayArrow) => ({ ...arrow, tone: "teal" as const });

/**
 * Babak 3: a bijective table with two ways back, Baso's g (a left inverse, gold) and Daeng Mappe's h
 * (a right inverse, teal). The teal arrows land exactly on the gold ones, and the chain of the proof says why:
 * g(y) = g(f(h(y))) because f(h(y)) = y, and g(f(h(y))) = h(y) because g(f(x)) = x. So g = h: one inverse, f⁻¹.
 */
export function MeetScene({ frame, labels }: ActionProps) {
  const signs = listOf(labels, "bijSigns", "KA,NGKA,PA,MPA");
  const spellings = listOf(labels, "bijSpellings", "ka,ngka,pa,mpa");
  const forth = labels.bijForth ?? "KA>ka,NGKA>ngka,PA>pa,MPA>mpa";
  const back = labels.bijBack ?? "ka>KA,ngka>NGKA,pa>PA,mpa>MPA";
  const firstInverseArrows = map(arrowsOf(back, frame, 18, 3), createFirstInverseArrow);
  const heightArrows = map(arrowsOf(back, frame, 40, 3), createHeightArrow);
  const lines = [
    { text: labels.chainOne, why: labels.chainOneWhy, at: 56 },
    { text: labels.chainTwo, why: labels.chainTwoWhy, at: 72 },
  ];
  const renderResultLine = ({ at, text, why }: RenderResultLineInput, index: number) => {
    const resultRowOpacity = grow(frame, at, at + 8);
    const resultTextY = 112 + index * 76;
    const whyTextY = 140 + index * 76;
    return (
      <Drawing.Group key={index} opacity={resultRowOpacity}>
        <Drawing.Text {...MEET_SCENE.resultText} y={resultTextY}>
          {text}
        </Drawing.Text>
        <Drawing.Text {...MEET_SCENE.whyText} y={whyTextY}>
          {why}
        </Drawing.Text>
      </Drawing.Group>
    );
  };
  const resultLines = map(lines, renderResultLine);
  const panelForth = arrowsOf(forth, frame, 2, 3);
  const firstInverseOpacity = grow(frame, 20, 28);
  const heightGroupOpacity = grow(frame, 42, 50);
  const verdictProgress = grow(frame, 90, 100);
  return (
    <Drawing.Canvas viewBox={INVERSE_VIEW} style={FULL_SIZE}>
      <TwoWayPanel
        {...MEET_SCENE.panel}
        left={rows(signs)}
        right={rows(spellings)}
        forth={panelForth}
        back={[...firstInverseArrows, ...heightArrows]}
        title={labels.meetTitle}
        leftLabel={labels.signsLabel}
        rightLabel={labels.spellingsLabel}
      />
      <Drawing.Group opacity={firstInverseOpacity}>
        <Drawing.Rectangle {...MEET_SCENE.secondSwatch} />
        <Drawing.Text {...MEET_SCENE.secondText}>{labels.gLegend}</Drawing.Text>
      </Drawing.Group>
      <Drawing.Group opacity={heightGroupOpacity}>
        <Drawing.Rectangle {...MEET_SCENE.thirdSwatch} />
        <Drawing.Text {...MEET_SCENE.thirdText}>{labels.hLegend}</Drawing.Text>
      </Drawing.Group>
      {resultLines}
      <Stamp {...MEET_SCENE.verdict} text={labels.meetStamp} progress={verdictProgress} />
    </Drawing.Canvas>
  );
}
