import React from "react";
import { filter, flatMap, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { RUNNING_KAMPUNG } from "@/components/formats/labs/count-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { COUNT, BAR, BAR_TEXT, BASE, houseX, Number, Lane, Houses, Scrolls } from "./palang-invites-parts";

interface RenderRibbonArcInput {
  x: number;
  y: number;
}

const RIBBONS_RIBBON = { stroke: INK.secondary, strokeWidth: "0.9" } as const;

const createArc = (x: number) => {
  const isOtherHouseOnList = (y: number) => y !== x && RUNNING_KAMPUNG[x][y];
  const createRibbon = (y: number) => ({ x, y });
  return map(filter(range(COUNT), isOtherHouseOnList), createRibbon);
};
const renderRibbonArc = ({ x, y }: RenderRibbonArcInput) => {
  const first = houseX(x);
  const second = houseX(y);
  const lift = round(8 + Math.abs(second - first) * 0.22 + (second > first ? 4 : 0), 2);
  const ribbonKey = `${x}-${y}`;
  const ribbonPath = `M${first} ${BASE - 21} Q${(first + second) / 2} ${BASE - 21 - lift} ${second} ${BASE - 21}`;
  return <path key={ribbonKey} d={ribbonPath} {...RIBBONS_RIBBON} />;
};

/** Ribbons from each house's roof to the houses on its list: g(b) = {b, m}, g(m) = {j}, g(j) = {b, m, j}. */
function Ribbons() {
  const arcs = flatMap(range(COUNT), createArc);
  const ribbonArcs = map(arcs, renderRibbonArc);
  return <>{ribbonArcs}</>;
}

const LANTERNS_LANTERN = { cy: BASE - 6, r: 1.8, fill: INK.primary, stroke: INK.gold, strokeWidth: "0.5" } as const;

const isOnOwnList = (index: number) => RUNNING_KAMPUNG[index][index];
const renderLantern = (houseIndex: number) => {
  const lanternCenterX = houseX(houseIndex) + 6;
  return <circle key={houseIndex} cx={lanternCenterX} {...LANTERNS_LANTERN} />;
};

/** A lantern on each house that is on its own list (x ∈ g(x)): houses b and j. */
function Lanterns() {
  const lanterns = map(filter(range(COUNT), isOnOwnList), renderLantern);
  return <>{lanterns}</>;
}

const UMBUL = {
  pole: { stroke: INK.soft, strokeWidth: "0.6" },
  cloth: { y: BASE - 23, width: 3, height: 12, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.3" },
  scroll: { x: 100, y: 6, width: 18, height: 6, rx: 1.5, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.6" },
  listLabel: { x: 109, y: 10.6, content: BAR_TEXT, size: 3.6 },
} as const;

const isOnUnheldList = (index: number) => BAR[index];
const renderBanner = (houseIndex: number) => {
  const polePath = `M${houseX(houseIndex) - 13} ${BASE} V${BASE - 24}`;
  const clothX = houseX(houseIndex) - 12.7;
  return (
    <g key={houseIndex}>
      <path d={polePath} {...UMBUL.pole} />
      <rect x={clothX} {...UMBUL.cloth} />
    </g>
  );
};

/** An umbul-umbul at each house on the list nobody holds (m), and Bang Jali's gold scroll of that list. */
function Umbul() {
  const banners = map(filter(range(COUNT), isOnUnheldList), renderBanner);
  return (
    <>
      {banners}
      <rect {...UMBUL.scroll} />
      <Number {...UMBUL.listLabel} />
    </>
  );
}

const whenOne = () => <Lane />;
const whenTwo = () => (
  <>
    <Lane />
    <Houses />
  </>
);
const whenThree = () => (
  <>
    <Lane />
    <Houses />
    <Scrolls />
  </>
);
const whenFour = () => (
  <>
    <Lane />
    <Houses />
    <Scrolls />
    <Ribbons />
  </>
);
const whenFive = () => (
  <>
    <Lane />
    <Houses />
    <Scrolls />
    <Ribbons />
    <Lanterns />
  </>
);
const otherwiseUmbul = () => (
  <>
    <Lane />
    <Houses />
    <Scrolls />
    <Ribbons />
    <Lanterns />
    <Umbul />
  </>
);

export function PalangInvitesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseUmbul);
}
