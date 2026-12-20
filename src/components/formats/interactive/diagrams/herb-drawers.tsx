import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { tripleCode, zigzag } from "@/components/formats/labs/pairing-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { WOOD, PICK, COMPARTMENTS, centerX, centerY, Number, Carcass, Drawers, Thread } from "./herb-drawers-parts";
import { LedgerAndAbacus } from "./herb-drawers-pieces";

const COMPARTMENT_DRAWER = {
  divider: { stroke: INK.soft, strokeWidth: "0.9" },
  compartmentCode: { y: 45, color: INK.secondary, size: 4.2 },
  compartmentIndex: { y: 58, size: 3.6 },
  tray: { x: 80, y: 34, width: 36, height: 18, rx: 1.5, fill: WOOD, stroke: INK.soft, strokeWidth: "1.4" },
  pullCord: {
    d: `M${centerX(PICK.second) + 5} ${centerY(PICK.first)} Q76 22 80 34`,
    stroke: INK.gold,
    strokeWidth: "1",
    strokeDasharray: "2 1.5",
  },
} as const;

const renderDivider = (compartmentIndex: number) => {
  const dividerPath = `M${80 + compartmentIndex * 9} 34 V52`;
  return <path key={compartmentIndex} d={dividerPath} {...COMPARTMENT_DRAWER.divider} />;
};
const renderCodeLabel = (compartmentIndex: number) => {
  const compartmentCodeKey = `c${compartmentIndex}`;
  const compartmentCodeX = 84.5 + compartmentIndex * 9;
  return (
    <Number
      key={compartmentCodeKey}
      x={compartmentCodeX}
      {...COMPARTMENT_DRAWER.compartmentCode}
      content={tripleCode(PICK, compartmentIndex)}
    />
  );
};
const renderIndexLabel = (otherCompartmentIndex: number) => {
  const compartmentIndexKey = `k${otherCompartmentIndex}`;
  const compartmentIndex = { x: 84.5 + otherCompartmentIndex * 9, content: `k=${otherCompartmentIndex}` };
  return <Number key={compartmentIndexKey} {...compartmentIndex} {...COMPARTMENT_DRAWER.compartmentIndex} />;
};

/** Drawer ⟨1, 2⟩ pulled onto the counter with its four compartments, each carrying g(g(1, 2), k). */
function CompartmentDrawer() {
  const dividers = map(range(1, COMPARTMENTS), renderDivider);
  const codeLabels = map(range(COMPARTMENTS), renderCodeLabel);
  const indexLabels = map(range(COMPARTMENTS), renderIndexLabel);
  return (
    <>
      <rect {...COMPARTMENT_DRAWER.tray} />
      {dividers}
      {codeLabels}
      {indexLabels}
      <path {...COMPARTMENT_DRAWER.pullCord} />
    </>
  );
}

const pickTone = (row: number, column: number) => (row === PICK.first && column === PICK.second ? INK.gold : null);

const topRowTone = (row: number) => (row === 0 ? INK.gold : null);

const codeLabel = (row: number, column: number) => zigzag({ first: row, second: column });

const topRowLabel = (row: number, column: number) => (row === 0 ? zigzag({ first: row, second: column }) : null);

/** Only the codes the red thread runs through, 0 … 14. */
const threadedLabel = (row: number, column: number) =>
  zigzag({ first: row, second: column }) < 15 ? zigzag({ first: row, second: column }) : null;

const whenOne = () => <Carcass />;
const whenTwo = () => (
  <>
    <Carcass />
    <Drawers />
  </>
);
const whenThree = () => (
  <>
    <Carcass />
    <Drawers label={topRowLabel} tone={topRowTone} />
  </>
);
const whenFour = () => (
  <>
    <Carcass />
    <Drawers label={threadedLabel} />
    <Thread />
  </>
);
const whenFive = () => (
  <>
    <Carcass />
    <Drawers label={codeLabel} tone={pickTone} />
    <LedgerAndAbacus />
  </>
);
const otherwiseCodedDrawers = () => (
  <>
    <Carcass />
    <Drawers label={codeLabel} tone={pickTone} />
    <CompartmentDrawer />
  </>
);

export function HerbDrawersDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseCodedDrawers);
}
