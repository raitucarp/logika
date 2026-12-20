import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { EMPTY_TERNATE, EMPTY_TIDORE } from "@/components/assembly3d/sculpt-korakora-example";
import { INK, NO_OUTLINE } from "./inks";
import { SEA, LEFT, RIGHT, PIER, ternateY, tidoreY, Number, Shore, ForthFleet } from "./korakora-strait-parts";
import { BackFleet } from "./korakora-strait-fleet";

const BUOYS = {
  ternateBuoy: { cx: LEFT + PIER + 6, r: 2.2, fill: INK.primary, stroke: NO_OUTLINE },
  tidoreBuoy: { cx: RIGHT - PIER - 6, r: 2.2, fill: INK.primary, stroke: NO_OUTLINE },
} as const;

const renderTernateBuoy = (berth: number) => {
  const ternateBuoyKey = `t${berth}`;
  return <circle key={ternateBuoyKey} {...BUOYS.ternateBuoy} cy={ternateY(berth)} />;
};
const renderTidoreBuoy = (z: number) => {
  const tidoreBuoyKey = `d${z}`;
  return <circle key={tidoreBuoyKey} {...BUOYS.tidoreBuoy} cy={tidoreY(z)} />;
};

/** Step 5 · buoys on the berths no boat takes: Ternate 1, Tidore −2, −1, 0. */
function Buoys() {
  const ternateBuoys = map(EMPTY_TERNATE, renderTernateBuoy);
  const tidoreBuoys = map(EMPTY_TIDORE, renderTidoreBuoy);
  return (
    <>
      {ternateBuoys}
      {tidoreBuoys}
    </>
  );
}

const STAR = {
  star: {
    d: "M60 3 L62 8 L67 8.5 L63 11.5 L64.5 16.5 L60 13.5 L55.5 16.5 L57 11.5 L53 8.5 L58 8 Z",
    fill: INK.gold,
    stroke: NO_OUTLINE,
  },
  plate: { x: 47, y: 18, width: 26, height: 8, rx: 2, fill: INK.raised, stroke: INK.gold, strokeWidth: "0.7" },
  label: { x: 60, y: 23.6, content: "ℤ⁺ ≈ ℤ", color: INK.gold, size: 4.4 },
} as const;

/** Step 6 · Om Yusuf's star over the strait, with ℤ⁺ ≈ ℤ. */
function Star() {
  return (
    <>
      <path {...STAR.star} />
      <rect {...STAR.plate} />
      <Number {...STAR.label} />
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

const whenOne = () => <Strait />;
const whenTwo = () => (
  <>
    <Strait />
    <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
  </>
);
const whenThree = () => (
  <>
    <Strait />
    <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
    <ForthFleet />
  </>
);
const whenFour = () => (
  <>
    <Strait />
    <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
    <ForthFleet />
    <BackFleet />
  </>
);
const whenFive = () => (
  <>
    <Strait />
    <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
    <ForthFleet />
    <BackFleet />
    <Buoys />
  </>
);
const otherwiseStarOverStrait = () => (
  <>
    <Strait />
    <Shore {...KORAKORA_STRAIT_STEPS_TIDORE_SHORE} />
    <ForthFleet />
    <BackFleet />
    <Buoys />
    <Star />
  </>
);

export function KorakoraStraitDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseStarOverStrait);
}
