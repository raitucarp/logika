import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { COUNT, EVENS, cannonX, Number, Bank, Cannons } from "./carbide-cannons-parts";
import { Board } from "./carbide-cannons-board";

const VOLLEY = {
  glow: { cy: 50, r: 3.4, fill: INK.gold, fillOpacity: 0.5, stroke: INK.gold, strokeWidth: "0.8" },
  smoke: { cy: 50, r: 5.6, stroke: INK.gold, strokeWidth: "0.5", strokeDasharray: "1 1" },
  bit: { y: 43 },
} as const;

const renderVolley = (index: number) => {
  const glowCenterX = cannonX(index) + 6;
  const flash = EVENS[index] === 1 ? <circle cx={glowCenterX} {...VOLLEY.glow} /> : null;
  const smokeCenterX = cannonX(index) + 6;
  const smokeRing = EVENS[index] === 1 ? <circle cx={smokeCenterX} {...VOLLEY.smoke} /> : null;
  const numberColor = EVENS[index] === 1 ? INK.gold : INK.soft;
  const bitX = cannonX(index) + 6;
  return (
    <g key={index}>
      {flash}
      {smokeRing}
      <Number x={bitX} {...VOLLEY.bit} content={EVENS[index]} color={numberColor} />
    </g>
  );
};

/** The volley of the evens: light and smoke over cannons 2, 4, 6, and the pattern 0 1 0 1 0 1 above them. */
function Volley() {
  const volleys = map(range(COUNT), renderVolley);
  return <>{volleys}</>;
}

const CARBIDE_CANNONS_STEPS = {
  ribbonedCannons: { hasRibbons: true },
  diagonalBoard: { hasDiagonal: true },
} as const;

const whenOne = () => <Bank />;
const whenTwo = () => (
  <>
    <Bank />
    <Cannons />
  </>
);
const whenThree = () => (
  <>
    <Bank />
    <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
  </>
);
const whenFour = () => (
  <>
    <Bank />
    <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
    <Volley />
  </>
);
const whenFive = () => (
  <>
    <Bank />
    <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
    <Volley />
    <Board />
  </>
);
const otherwiseDiagonalBoard = () => (
  <>
    <Bank />
    <Cannons {...CARBIDE_CANNONS_STEPS.ribbonedCannons} />
    <Board {...CARBIDE_CANNONS_STEPS.diagonalBoard} />
  </>
);

export function CarbideCannonsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseDiagonalBoard);
}
