import { map } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { BOARD_WIDTH, X, Y, FLOOR_WIDTH, CORNER_WIDTH, Label, Floor, Panel, Overlap } from "./tongkonan-squares-parts";
import { Measure } from "./tongkonan-squares-measure";

const CORNERS_PATCH = {
  width: CORNER_WIDTH - 2,
  height: CORNER_WIDTH - 2,
  stroke: INK.secondary,
  strokeWidth: "1",
  strokeDasharray: "2 1.2",
} as const;

const renderCorner = ([x, y]: number[]) => {
  const patch = { x: x + 1, y: y + 1 };
  const sideLabel = { x: x + CORNER_WIDTH / 2, y: y + CORNER_WIDTH / 2 + 1.5 };
  return (
    <g key={x}>
      <rect {...patch} {...CORNERS_PATCH} />
      <Label {...sideLabel} content={String(CORNER_WIDTH / BOARD_WIDTH)} color={INK.secondary} />
    </g>
  );
};

/** Step 5 · the two bare corners of side q = 2. */
function Corners() {
  const corners = map(
    [
      [X, Y],
      [X + FLOOR_WIDTH - CORNER_WIDTH, Y + FLOOR_WIDTH - CORNER_WIDTH],
    ],
    renderCorner
  );
  return <>{corners}</>;
}

const TONGKONAN_SQUARES_STEPS = {
  frontPanel: { which: "a" },
  backPanel: { which: "b" },
} as const;

const whenOne = () => <Floor />;
const whenTwo = () => (
  <>
    <Floor />
    <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
  </>
);
const whenThree = () => (
  <>
    <Floor />
    <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
    <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
  </>
);
const whenFour = () => (
  <>
    <Floor />
    <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
    <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
    <Overlap />
  </>
);
const whenFive = () => (
  <>
    <Floor />
    <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
    <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
    <Overlap />
    <Corners />
  </>
);
const otherwiseMeasuredFloor = () => (
  <>
    <Floor />
    <Panel {...TONGKONAN_SQUARES_STEPS.frontPanel} />
    <Panel {...TONGKONAN_SQUARES_STEPS.backPanel} />
    <Overlap />
    <Corners />
    <Measure />
  </>
);

export function TongkonanSquaresDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseMeasuredFloor);
}
