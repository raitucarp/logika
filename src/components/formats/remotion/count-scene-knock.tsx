"use client";

import { clamp, map, range, round } from "lodash-es";
import { grow } from "./prop-scene-kit-parts";
import { fill } from "../labs/inverse-math-text";
import { nobodysList, type Grid } from "../labs/count-math";
import { ScrollSvg } from "./count-scene-kit";
import { COUNT_VIEW, HUE, HouseSvg, exampleOf, plainGroup } from "./count-scene-kit-parts";
import { FULL_SIZE, type ActionProps, type StageLabels } from "./stage-kit";
import { JALI_Y, JaliSvg } from "./count-scene-jali";
import * as Drawing from "@/components/ui/Drawing";

const HOUSE = { x: 80, step: 140, y: 112 };
const START = 8;
const LEG = 20;
const WALK = 12;

const KNOCK_SCENE = {
  listText: { y: HOUSE.y + 50, textAnchor: "middle", fill: HUE.ink, fontSize: "15" },
  verdictText: { y: HOUSE.y + 74, textAnchor: "middle", fontSize: "14" },
  differText: { y: HOUSE.y + 98, textAnchor: "middle", fill: HUE.coral, fontSize: "15", fontWeight: "bold" },
  street: { stroke: HUE.muted, strokeWidth: "2", strokeDasharray: "6 6" },
  barTitle: { y: 40, textAnchor: "middle", fill: HUE.gold, fontSize: "15", fontWeight: "bold" },
  barScroll: { y: 70, width: 110, tone: "gold" },
  noneText: { y: 128, textAnchor: "middle", fill: HUE.ink, fontSize: "15" },
  cantorText: { y: 166, textAnchor: "middle", fill: HUE.teal, fontSize: "22", fontWeight: "bold" },
  russellText: { y: 200, textAnchor: "middle", fill: HUE.muted, fontSize: "14" },
} as const;

interface AnsweringHousesProps {
  readonly frame: number;
  readonly houseCount: number;
  readonly leg: number;
  readonly endAt: number;
  readonly grid: Grid;
  readonly shorts: string[];
  readonly houseX: (houseIndex: number) => number;
  readonly labels: StageLabels;
}

/** The houses, each answering whether it stands on its own list. */
function AnsweringHouses({ frame, houseCount, leg, endAt, grid, shorts, houseX, labels }: AnsweringHousesProps) {
  const arrived = (houseIndex: number) => frame >= START + houseIndex * LEG + WALK;
  const renderHouse = (index: number) => {
    const houseGlow = arrived(index) && leg === index && frame < endAt ? 1 : 0;
    const verdictFill = grid[index][index] ? HUE.gold : HUE.coral;
    const verdict = fill((grid[index][index] ? labels.memberLine : labels.outsiderLine) ?? "", { x: shorts[index] });
    const answerOpacity = grow(frame, START + index * LEG + WALK, START + index * LEG + WALK + 4);
    return (
      <g key={index}>
        <HouseSvg x={houseX(index)} y={HOUSE.y} mark={shorts[index]} isLit={grid[index][index]} glow={houseGlow} />
        <g opacity={answerOpacity}>
          <text x={houseX(index)} {...KNOCK_SCENE.listText}>
            {fill(labels.listLine ?? "", { x: shorts[index], list: plainGroup(shorts, grid[index]) })}
          </text>
          <text x={houseX(index)} {...KNOCK_SCENE.verdictText} fill={verdictFill}>
            {verdict}
          </text>
          <text x={houseX(index)} {...KNOCK_SCENE.differText}>
            {fill(labels.differLine ?? "", { x: shorts[index] })}
          </text>
        </g>
      </g>
    );
  };
  const houses = map(range(houseCount), renderHouse);
  return <>{houses}</>;
}

/**
 * Babak 3: Bang Jali carries the list nobody holds from door to door. At door x the riddle answers itself:
 * x is on its own list exactly when it is not on his, so his list differs from g(x) at x. No house holds it:
 * no g : A → ℘(A) is surjective, and A ≺ ℘(A).
 */
export function KnockScene({ frame, labels }: ActionProps) {
  const { shorts, grid } = exampleOf(labels);
  const length = shorts.length;
  const bar = nobodysList(grid);
  const houseX = (houseIndex: number) => HOUSE.x + houseIndex * HOUSE.step;
  const leg = clamp(Math.floor((frame - START) / LEG), 0, length - 1);
  const from = leg === 0 ? 20 : houseX(leg - 1) + 34;
  const jaliX = from + (houseX(leg) + 34 - from) * grow(frame, START + leg * LEG, START + leg * LEG + WALK);

  const endAt = START + length * LEG;
  const panelX = HOUSE.x + length * HOUSE.step + 30;

  const streetPath = `M0 ${JALI_Y + 4} H${panelX - 30}`;
  const walkerX = round(jaliX, 2);
  const barTitleX = panelX + 80;
  const barScrollX = panelX + 80;
  const noneText = { x: panelX + 80, opacity: grow(frame, endAt, endAt + 6) };
  const cantorText = { x: panelX + 80, opacity: grow(frame, endAt + 6, endAt + 12) };
  const russellText = { x: panelX + 80, opacity: grow(frame, endAt + 12, endAt + 18) };
  return (
    <Drawing.Canvas viewBox={COUNT_VIEW} style={FULL_SIZE}>
      <Drawing.Path d={streetPath} {...KNOCK_SCENE.street} />
      <AnsweringHouses
        frame={frame}
        houseCount={length}
        leg={leg}
        endAt={endAt}
        grid={grid}
        shorts={shorts}
        houseX={houseX}
        labels={labels}
      />
      <JaliSvg x={walkerX} />
      <Drawing.Text x={barTitleX} {...KNOCK_SCENE.barTitle}>
        {labels.barTitle}
      </Drawing.Text>
      <ScrollSvg x={barScrollX} {...KNOCK_SCENE.barScroll} text={plainGroup(shorts, bar)} />
      <Drawing.Text {...noneText} {...KNOCK_SCENE.noneText}>
        {labels.noneLine}
      </Drawing.Text>
      <Drawing.Text {...cantorText} {...KNOCK_SCENE.cantorText}>
        {labels.cantorLine}
      </Drawing.Text>
      <Drawing.Text {...russellText} {...KNOCK_SCENE.russellText}>
        {labels.russellLine}
      </Drawing.Text>
    </Drawing.Canvas>
  );
}
