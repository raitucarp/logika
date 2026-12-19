import React from "react";
import { filter, map, round } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { EMPTY_TERNATE, EMPTY_TIDORE, TIDORE_BERTHS, ade } from "@/components/assembly3d/sculpt-korakora-example";
import { INK, NO_OUTLINE } from "./inks";
import { SEA, LEFT, RIGHT, PIER, ternateY, tidoreY, Num, Shore, Boat, ForthFleet } from "./korakora-strait-parts";

const BACK_FLEET = {
  route: { stroke: INK.secondary, strokeWidth: "0.5", strokeDasharray: "1.2 1" },
  landedBoat: { x: LEFT + PIER + 6, color: INK.secondary },
  beyond: { x: LEFT + PIER + 6, y: 82, v: "…", color: INK.secondary },
} as const;

/** Step 4 · Tidore's boats under g: to Ternate's berths 2 … 6; boat −2 goes on to berth 7, past the "…". */
function BackFleet() {
  const backRoutes = map(TIDORE_BERTHS, (z) => {
    const to = ade(z) <= 6 ? ternateY(ade(z)) : 80;
    const routeKey = `g${z}`;
    const routePath = `M${RIGHT - PIER} ${tidoreY(z)} L${LEFT + PIER + 6} ${round(to, 2)}`;
    return <path key={routeKey} d={routePath} {...BACK_FLEET.route} />;
  });
  const landedBack = map(
    filter(TIDORE_BERTHS, (z) => ade(z) <= 6),
    (z) => <Boat key={z} {...BACK_FLEET.landedBoat} y={ternateY(ade(z))} n={z} />,
  );
  return (
    <>
      {backRoutes}
      {landedBack}
      <Num {...BACK_FLEET.beyond} />
    </>
  );
}

const BUOYS = {
  ternateBuoy: { cx: LEFT + PIER + 6, r: 2.2, fill: INK.primary, stroke: NO_OUTLINE },
  tidoreBuoy: { cx: RIGHT - PIER - 6, r: 2.2, fill: INK.primary, stroke: NO_OUTLINE },
} as const;

/** Step 5 · buoys on the berths no boat takes: Ternate 1, Tidore −2, −1, 0. */
function Buoys() {
  const ternateBuoys = map(EMPTY_TERNATE, (n) => {
    const ternateBuoyKey = `t${n}`;
    return <circle key={ternateBuoyKey} {...BUOYS.ternateBuoy} cy={ternateY(n)} />;
  });
  const tidoreBuoys = map(EMPTY_TIDORE, (z) => {
    const tidoreBuoyKey = `d${z}`;
    return <circle key={tidoreBuoyKey} {...BUOYS.tidoreBuoy} cy={tidoreY(z)} />;
  });
  return (
    <>
      {ternateBuoys}
      {tidoreBuoys}
    </>
  );
}

const STAR = {
  star: { d: "M60 3 L62 8 L67 8.5 L63 11.5 L64.5 16.5 L60 13.5 L55.5 16.5 L57 11.5 L53 8.5 L58 8 Z", fill: INK.gold, stroke: NO_OUTLINE },
  plate: { x: 47, y: 18, width: 26, height: 8, rx: 2, fill: INK.raised, stroke: INK.gold, strokeWidth: "0.7" },
  label: { x: 60, y: 23.6, v: "ℤ⁺ ≈ ℤ", color: INK.gold, size: 4.4 },
} as const;

/** Step 6 · Om Yusuf's star over the strait, with ℤ⁺ ≈ ℤ. */
function Star() {
  return (
    <>
      <path {...STAR.star} />
      <rect {...STAR.plate} />
      <Num {...STAR.label} />
    </>
  );
}

const STRAIT = {
  water: { x: LEFT, y: 4, width: RIGHT - LEFT, height: 76, fill: SEA, stroke: NO_OUTLINE },
  ternateShore: { side: "ternate" },
} as const;

function Strait() {
  return (
    <>
      <rect {...STRAIT.water} />
      <Shore {...STRAIT.ternateShore} />
    </>
  );
}

const KORAKORA_STRAIT_STEPS_TIDORE_SHORE = { side: "tidore" } as const;

export function KorakoraStraitDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Strait />)
    .with(2, () => (
      <>
        <Strait />
        <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
      </>
    ))
    .with(3, () => (
      <>
        <Strait />
        <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
        <ForthFleet />
      </>
    ))
    .with(4, () => (
      <>
        <Strait />
        <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
        <ForthFleet />
        <BackFleet />
      </>
    ))
    .with(5, () => (
      <>
        <Strait />
        <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
        <ForthFleet />
        <BackFleet />
        <Buoys />
      </>
    ))
    .otherwise(() => (
      <>
        <Strait />
        <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
        <ForthFleet />
        <BackFleet />
        <Buoys />
        <Star />
      </>
    ));
}
