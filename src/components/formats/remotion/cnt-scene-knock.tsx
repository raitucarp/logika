"use client";

import React from "react";
import { clamp, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inv-math";
import { nobodysList, type Grid } from "../labs/cnt-math";
import { ScrollSvg } from "./cnt-scene-kit";
import { CNT_VIEW, HUE, HouseSvg, exampleOf, plainGroup } from "./cnt-scene-kit-parts";
import { FULL_SIZE, type ActProps, type StageLabels } from "./stage-kit";

const HOUSE = { x: 80, step: 140, y: 112 };
const START = 8;
const LEG = 20;
const WALK = 12;
const JALI_Y = 282;

const JALI_SVG = {
  body: { y: JALI_Y - 34, width: 18, height: 30, rx: 6, fill: "#26262C", stroke: HUE.muted, strokeWidth: "1.5" },
  sash: { y: JALI_Y - 20, width: 20, height: 5, fill: HUE.coral },
  leg: { y: JALI_Y - 6, width: 6, height: 8, fill: "#26262C" },
  head: { cy: JALI_Y - 42, r: 8, fill: "#8A5A3A" },
  peci: { y: JALI_Y - 53, width: 14, height: 6, rx: 2, fill: "#111111" },
  scrollRoll: { y: JALI_Y - 48, width: 8, height: 22, rx: 4, fill: HUE.gold },
} as const;

/** Bang Jali: black pangsi, a red sash, a peci, and the gold scroll held up in one hand. */
function JaliSvg({ x }: { readonly x: number }) {
  const bodyX = x - 9;
  const sashX = x - 10;
  const leftLegX = x - 8;
  const rightLegX = x + 2;
  const peciX = x - 7;
  const scrollRollX = x + 12;
  return (
    <g>
      <rect x={bodyX} {...JALI_SVG.body} />
      <rect x={sashX} {...JALI_SVG.sash} />
      <rect x={leftLegX} {...JALI_SVG.leg} />
      <rect x={rightLegX} {...JALI_SVG.leg} />
      <circle cx={x} {...JALI_SVG.head} />
      <rect x={peciX} {...JALI_SVG.peci} />
      <rect x={scrollRollX} {...JALI_SVG.scrollRoll} />
    </g>
  );
}

const KNOCK_SCENE = {
  listText: { y: HOUSE.y + 50, textAnchor: "middle", fill: HUE.ink, fontSize: "15" },
  verdictText: { y: HOUSE.y + 74, textAnchor: "middle", fontSize: "14" },
  differText: { y: HOUSE.y + 98, textAnchor: "middle", fill: HUE.coral, fontSize: "15", fontWeight: "bold" },
  street: { stroke: HUE.muted, strokeWidth: "2", strokeDasharray: "6 6" },
  barTitle: { y: 40, textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  barScroll: { y: 70, w: 110, tone: "gold" },
  noneText: { y: 128, textAnchor: "middle", fill: HUE.ink, fontSize: "15" },
  cantorText: { y: 166, textAnchor: "middle", fill: HUE.teal, fontSize: "22", fontWeight: "bold" },
  russellText: { y: 200, textAnchor: "middle", fill: HUE.muted, fontSize: "14" },
} as const;

interface AnsweringHousesProps {
  readonly frame: number;
  readonly n: number;
  readonly leg: number;
  readonly endAt: number;
  readonly grid: Grid;
  readonly shorts: string[];
  readonly houseX: (k: number) => number;
  readonly t: StageLabels;
}

/** The houses, each answering whether it stands on its own list. */
function AnsweringHouses({ frame, n, leg, endAt, grid, shorts, houseX, t }: AnsweringHousesProps) {
  const arrived = (k: number) => frame >= START + k * LEG + WALK;
  const houses = map(range(n), (k) => {
    const houseGlow = arrived(k) && leg === k && frame < endAt ? 1 : 0;
    const verdictFill = grid[k][k] ? HUE.gold : HUE.coral;
    const verdict = fill((grid[k][k] ? t.memberLine : t.outsiderLine) ?? "", { x: shorts[k] });
    const answerOpacity = grow(frame, START + k * LEG + WALK, START + k * LEG + WALK + 4);
    return (
      <g key={k}>
        <HouseSvg x={houseX(k)} y={HOUSE.y} mark={shorts[k]} isLit={grid[k][k]} glow={houseGlow} />
        <g opacity={answerOpacity}>
          <text x={houseX(k)} {...KNOCK_SCENE.listText}>
            {fill(t.listLine ?? "", { x: shorts[k], list: plainGroup(shorts, grid[k]) })}
          </text>
          <text x={houseX(k)} {...KNOCK_SCENE.verdictText} fill={verdictFill}>
            {verdict}
          </text>
          <text x={houseX(k)} {...KNOCK_SCENE.differText}>
            {fill(t.differLine ?? "", { x: shorts[k] })}
          </text>
        </g>
      </g>
    );
  });
  return <>{houses}</>;
}

/**
 * Babak 3: Bang Jali carries the list nobody holds from door to door. At door x the riddle answers itself:
 * x is on its own list exactly when it is not on his, so his list differs from g(x) at x. No house holds it:
 * no g : A → ℘(A) is surjective, and A ≺ ℘(A).
 */
export function KnockScene({ frame, t }: ActProps) {
  const { shorts, grid } = exampleOf(t);
  const n = shorts.length;
  const bar = nobodysList(grid);
  const houseX = (k: number) => HOUSE.x + k * HOUSE.step;
  const leg = clamp(Math.floor((frame - START) / LEG), 0, n - 1);
  const from = leg === 0 ? 20 : houseX(leg - 1) + 34;
  const jaliX = from + (houseX(leg) + 34 - from) * grow(frame, START + leg * LEG, START + leg * LEG + WALK);

  const endAt = START + n * LEG;
  const panelX = HOUSE.x + n * HOUSE.step + 30;

  const streetPath = `M0 ${JALI_Y + 4} H${panelX - 30}`;
  const walkerX = round(jaliX, 2);
  const barTitleX = panelX + 80;
  const barScrollX = panelX + 80;
  const noneText = { x: panelX + 80, opacity: grow(frame, endAt, endAt + 6) };
  const cantorText = { x: panelX + 80, opacity: grow(frame, endAt + 6, endAt + 12) };
  const russellText = { x: panelX + 80, opacity: grow(frame, endAt + 12, endAt + 18) };
  return (
    <svg viewBox={CNT_VIEW} style={FULL_SIZE}>
      <path d={streetPath} {...KNOCK_SCENE.street} />
      <AnsweringHouses frame={frame} n={n} leg={leg} endAt={endAt} grid={grid} shorts={shorts} houseX={houseX} t={t} />
      <JaliSvg x={walkerX} />
      <text x={barTitleX} {...KNOCK_SCENE.barTitle}>
        {t.barTitle}
      </text>
      <ScrollSvg x={barScrollX} {...KNOCK_SCENE.barScroll} text={plainGroup(shorts, bar)} />
      <text {...noneText} {...KNOCK_SCENE.noneText}>
        {t.noneLine}
      </text>
      <text {...cantorText} {...KNOCK_SCENE.cantorText}>
        {t.cantorLine}
      </text>
      <text {...russellText} {...KNOCK_SCENE.russellText}>
        {t.russellLine}
      </text>
    </svg>
  );
}
