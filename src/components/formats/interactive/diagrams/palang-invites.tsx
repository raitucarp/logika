import React from "react";
import { filter, flatMap, map, range, round } from "lodash-es";
import { match } from "ts-pattern";
import { RUNNING_KAMPUNG } from "@/components/formats/labs/cnt-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { COUNT, BAR, BAR_TEXT, BASE, houseX, Num, Lane, Houses, Scrolls } from "./palang-invites-parts";

const RIBBONS_RIBBON = { stroke: INK.secondary, strokeWidth: "0.9" } as const;

/** Ribbons from each house's roof to the houses on its list: g(b) = {b, m}, g(m) = {j}, g(j) = {b, m, j}. */
function Ribbons() {
  const arcs = flatMap(range(COUNT), (x) =>
    map(
      filter(range(COUNT), (y) => y !== x && RUNNING_KAMPUNG[x][y]),
      (y) => ({ x, y }),
    ),
  );
  const ribbonArcs = map(arcs, ({ x, y }) => {
    const a = houseX(x);
    const b = houseX(y);
    const lift = round(8 + Math.abs(b - a) * 0.22 + (b > a ? 4 : 0), 2);
    const ribbonKey = `${x}-${y}`;
    const ribbonPath = `M${a} ${BASE - 21} Q${(a + b) / 2} ${BASE - 21 - lift} ${b} ${BASE - 21}`;
    return <path key={ribbonKey} d={ribbonPath} {...RIBBONS_RIBBON} />;
  });
  return <>{ribbonArcs}</>;
}

const LANTERNS_LANTERN = { cy: BASE - 6, r: 1.8, fill: INK.primary, stroke: INK.gold, strokeWidth: "0.5" } as const;

/** A lantern on each house that is on its own list (x ∈ g(x)): houses b and j. */
function Lanterns() {
  const lanterns = map(
    filter(range(COUNT), (i) => RUNNING_KAMPUNG[i][i]),
    (i) => {
      const lanternCx = houseX(i) + 6;
      return <circle key={i} cx={lanternCx} {...LANTERNS_LANTERN} />;
    },
  );
  return <>{lanterns}</>;
}

const UMBUL = {
  pole: { stroke: INK.soft, strokeWidth: "0.6" },
  cloth: { y: BASE - 23, width: 3, height: 12, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.3" },
  scroll: { x: 100, y: 6, width: 18, height: 6, rx: 1.5, fill: INK.gold, stroke: INK.soft, strokeWidth: "0.6" },
  listLabel: { x: 109, y: 10.6, v: BAR_TEXT, size: 3.6 },
} as const;

/** An umbul-umbul at each house on the list nobody holds (m), and Bang Jali's gold scroll of that list. */
function Umbul() {
  const banners = map(
    filter(range(COUNT), (i) => BAR[i]),
    (i) => {
      const polePath = `M${houseX(i) - 13} ${BASE} V${BASE - 24}`;
      const clothX = houseX(i) - 12.7;
      return (
        <g key={i}>
          <path d={polePath} {...UMBUL.pole} />
          <rect x={clothX} {...UMBUL.cloth} />
        </g>
      );
    },
  );
  return (
    <>
      {banners}
      <rect {...UMBUL.scroll} />
      <Num {...UMBUL.listLabel} />
    </>
  );
}

export function PalangInvitesDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Lane />)
    .with(2, () => (
      <>
        <Lane />
        <Houses />
      </>
    ))
    .with(3, () => (
      <>
        <Lane />
        <Houses />
        <Scrolls />
      </>
    ))
    .with(4, () => (
      <>
        <Lane />
        <Houses />
        <Scrolls />
        <Ribbons />
      </>
    ))
    .with(5, () => (
      <>
        <Lane />
        <Houses />
        <Scrolls />
        <Ribbons />
        <Lanterns />
      </>
    ))
    .otherwise(() => (
      <>
        <Lane />
        <Houses />
        <Scrolls />
        <Ribbons />
        <Lanterns />
        <Umbul />
      </>
    ));
}
