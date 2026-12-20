import { match } from "ts-pattern";
import { fractionText, fraction } from "@/components/formats/labs/cut-fraction";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { X, Y, Label, Post, Flood, Ribbons } from "./limboto-gauge-parts";
import { House, Keramba } from "./limboto-gauge-house";

const MIRROR = {
  glass: { d: `M${X + 4} ${Y(0) + 3} L${X + 8} ${Y(0) - 3}`, stroke: INK.soft, strokeWidth: "1.4" },
  pointer: { d: `M${X - 3} ${Y(-1 / 2)} h6 L${X + 12} ${Y(-1 / 2) + 4} h2`, stroke: INK.primary, strokeWidth: "0.9" },
  label: { x: X + 15, y: Y(-1 / 2) + 5.4, content: fractionText(fraction(-1, 2)), color: INK.primary, anchor: "start" },
} as const;

/** Step 6 · the mirror at tanda nol turns the level 1/2 into −1/2. */
function Mirror() {
  return (
    <>
      <path {...MIRROR.glass} />
      <path {...MIRROR.pointer} />
      <Label {...MIRROR.label} />
    </>
  );
}

const whenOne = () => <Post />;
const whenTwo = () => (
  <>
    <Post />
    <Flood />
  </>
);
const whenThree = () => (
  <>
    <Post />
    <Flood />
    <Ribbons />
  </>
);
const whenFour = () => (
  <>
    <Post />
    <Flood />
    <Ribbons />
    <House />
  </>
);
const whenFive = () => (
  <>
    <Post />
    <Flood />
    <Ribbons />
    <House />
    <Keramba />
  </>
);
const otherwiseMirror = () => (
  <>
    <Post />
    <Flood />
    <Ribbons />
    <House />
    <Keramba />
    <Mirror />
  </>
);

export function LimbotoGaugeDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseMirror);
}
