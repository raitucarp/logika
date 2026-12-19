import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { WOOD, SUBS, plateAt, bowlAt, Label, Berugaq, Guests, Plates } from "./begibung-trays-parts";

const BOWLS = {
  card: { width: 9, height: 4.2, rx: 0.6, fill: INK.surface, stroke: INK.secondary, strokeWidth: "0.6" },
  cardTag: { color: INK.secondary, size: 2.8 },
  cord: { stroke: INK.gold, strokeWidth: "0.8" },
  bowl: { r: 1.6, fill: INK.secondary, fillOpacity: 0.35, stroke: INK.soft, strokeWidth: "0.7" },
} as const;

/** Step 4 · kobokan k_i right of each plate, tied by gold cords: g(p_i) = k_i. */
function Bowls({ hasCards = false }: { readonly hasCards?: boolean }) {
  const bowls = map(range(4), (i) => {
    const p = plateAt(i);
    const b = bowlAt(i);
    const card = { x: b.x - 4.5, y: b.y - 7.4 };
    const cardSlip = hasCards ? <rect {...card} {...BOWLS.card} /> : null;
    const cardTag = { x: b.x, y: b.y - 4.3, v: `t${SUBS[i]}` };
    const cardLabel = hasCards ? <Label {...cardTag} {...BOWLS.cardTag} /> : null;
    const cordPath = `M${p.x} ${p.y} L${b.x} ${b.y}`;
    return (
      <g key={i}>
        <path d={cordPath} {...BOWLS.cord} />
        <circle cx={b.x} cy={b.y} {...BOWLS.bowl} />
        {cardSlip}
        {cardLabel}
      </g>
    );
  });
  return <>{bowls}</>;
}

const LANE = {
  guestSpot: { cy: 63, r: 1.8, stroke: INK.gold, strokeWidth: "0.8" },
  trayLid: { stroke: INK.primary, strokeWidth: "0.7" },
  tray: { y: 66, width: 7, height: 5, rx: 0.8, stroke: INK.soft, strokeWidth: "0.7" },
  placeNumber: { y: 78, size: 3.2 },
  onward: { x: 110, y: 70, v: "…" },
} as const;

/** Step 6 · the endless lane: places 0, 1, 2, …, guests on the even ones, small dulang on the odd, fading off. */
function Lane() {
  const laneTrays = map(range(10), (n) => {
    const trayOpacity = n < 7 ? 1 : 0.4;
    const trayFill = n % 2 === 0 ? WOOD : "none";
    const guestSpotCx = 13.5 + n * 9.5;
    const evenMark = n % 2 === 0 ? <circle cx={guestSpotCx} {...LANE.guestSpot} /> : null;
    const trayLidPath = `M${11.5 + n * 9.5} 69 L${13.5 + n * 9.5} 67 L${15.5 + n * 9.5} 69`;
    const oddMark = n % 2 !== 0 ? <path d={trayLidPath} {...LANE.trayLid} /> : null;
    const trayX = 10 + n * 9.5;
    const placeNumberX = 13.5 + n * 9.5;
    return (
      <g key={n} opacity={trayOpacity}>
        <rect x={trayX} {...LANE.tray} fill={trayFill} />
        <Label x={placeNumberX} {...LANE.placeNumber} v={String(n)} />
        {evenMark}
        {oddMark}
      </g>
    );
  });
  return (
    <>
      {laneTrays}
      <Label {...LANE.onward} />
    </>
  );
}

const BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS = { hasCards: true } as const;

export function BegibungTraysDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Berugaq />)
    .with(2, () => (
      <>
        <Berugaq />
        <Guests />
      </>
    ))
    .with(3, () => (
      <>
        <Berugaq />
        <Guests />
        <Plates />
      </>
    ))
    .with(4, () => (
      <>
        <Berugaq />
        <Guests />
        <Plates />
        <Bowls />
      </>
    ))
    .with(5, () => (
      <>
        <Berugaq />
        <Guests />
        <Plates />
        <Bowls {...BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS} />
      </>
    ))
    .otherwise(() => (
      <>
        <Berugaq />
        <Guests />
        <Plates />
        <Bowls {...BEGIBUNG_TRAYS_STEPS_CARDED_BOWLS} />
        <Lane />
      </>
    ));
}
