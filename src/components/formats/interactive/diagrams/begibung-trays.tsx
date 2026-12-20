import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { Label, Berugaq, Guests, Plates } from "./begibung-trays-parts";
import { WOOD, SUBS, plateAt, bowlAt } from "./begibung-trays-geometry";

const BOWLS = {
  card: { width: 9, height: 4.2, rx: 0.6, fill: INK.surface, stroke: INK.secondary, strokeWidth: "0.6" },
  cardTag: { color: INK.secondary, size: 2.8 },
  cord: { stroke: INK.gold, strokeWidth: "0.8" },
  bowl: { r: 1.6, fill: INK.secondary, fillOpacity: 0.35, stroke: INK.soft, strokeWidth: "0.7" },
} as const;

interface BowlsProps {
  readonly hasCards?: boolean;
}

/** Step 4 · kobokan k_i right of each plate, tied by gold cords: g(p_i) = k_i. */
function Bowls({ hasCards = false }: BowlsProps) {
  const renderBowl = (index: number) => {
    const plate = plateAt(index);
    const bowl = bowlAt(index);
    const card = { x: bowl.x - 4.5, y: bowl.y - 7.4 };
    const cardSlip = hasCards ? <rect {...card} {...BOWLS.card} /> : null;
    const cardTag = { x: bowl.x, y: bowl.y - 4.3, content: `t${SUBS[index]}` };
    const cardLabel = hasCards ? <Label {...cardTag} {...BOWLS.cardTag} /> : null;
    const cordPath = `M${plate.x} ${plate.y} L${bowl.x} ${bowl.y}`;
    return (
      <g key={index}>
        <path d={cordPath} {...BOWLS.cord} />
        <circle cx={bowl.x} cy={bowl.y} {...BOWLS.bowl} />
        {cardSlip}
        {cardLabel}
      </g>
    );
  };
  const bowls = map(range(4), renderBowl);
  return <>{bowls}</>;
}

const LANE = {
  guestSpot: { cy: 63, r: 1.8, stroke: INK.gold, strokeWidth: "0.8" },
  trayLid: { stroke: INK.primary, strokeWidth: "0.7" },
  tray: { y: 66, width: 7, height: 5, rx: 0.8, stroke: INK.soft, strokeWidth: "0.7" },
  placeNumber: { y: 78, size: 3.2 },
  onward: { x: 110, y: 70, content: "…" },
} as const;

const renderLaneTray = (index: number) => {
  const trayOpacity = index < 7 ? 1 : 0.4;
  const trayFill = index % 2 === 0 ? WOOD : "none";
  const guestSpotCenterX = 13.5 + index * 9.5;
  const evenMark = index % 2 === 0 ? <circle cx={guestSpotCenterX} {...LANE.guestSpot} /> : null;
  const trayLidPath = `M${11.5 + index * 9.5} 69 L${13.5 + index * 9.5} 67 L${15.5 + index * 9.5} 69`;
  const oddMark = index % 2 !== 0 ? <path d={trayLidPath} {...LANE.trayLid} /> : null;
  const trayX = 10 + index * 9.5;
  const placeNumberX = 13.5 + index * 9.5;
  return (
    <g key={index} opacity={trayOpacity}>
      <rect x={trayX} {...LANE.tray} fill={trayFill} />
      <Label x={placeNumberX} {...LANE.placeNumber} content={String(index)} />
      {evenMark}
      {oddMark}
    </g>
  );
};

/** Step 6 · the endless lane: places 0, 1, 2, …, guests on the even ones, small dulang on the odd, fading off. */
function Lane() {
  const laneTrays = map(range(10), renderLaneTray);
  return (
    <>
      {laneTrays}
      <Label {...LANE.onward} />
    </>
  );
}

const BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS = { hasCards: true } as const;

const whenOne = () => <Berugaq />;
const whenTwo = () => (
  <>
    <Berugaq />
    <Guests />
  </>
);
const whenThree = () => (
  <>
    <Berugaq />
    <Guests />
    <Plates />
  </>
);
const whenFour = () => (
  <>
    <Berugaq />
    <Guests />
    <Plates />
    <Bowls />
  </>
);
const whenFive = () => (
  <>
    <Berugaq />
    <Guests />
    <Plates />
    <Bowls {...BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS} />
  </>
);
const otherwiseEndlessLane = () => (
  <>
    <Berugaq />
    <Guests />
    <Plates />
    <Bowls {...BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS} />
    <Lane />
  </>
);

export function BegibungTraysDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseEndlessLane);
}
