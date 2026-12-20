import { flatMap, join, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { zigCode } from "@/components/formats/labs/zig-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK, NO_OUTLINE } from "./inks";
import { SIDE, centerX, centerY, ZIG, Field, Windmill, Heads, RowRope } from "./salt-pans-parts";
import type { Pan } from "@/components/formats/labs/zig-math";
import { Rack } from "./salt-pans-pieces";

const ZIG_CORD_SHAPE = { stroke: INK.gold, strokeWidth: "1.8", strokeLinejoin: "round", fill: "none" } as const;

const createZigzagPoint = ({ row, column }: Pan) => `${centerX(column)},${centerY(row)}`;

function ZigCord() {
  const zigzagPoints = join(map(ZIG, createZigzagPoint), " ");
  return <polyline points={zigzagPoints} {...ZIG_CORD_SHAPE} />;
}

const HEAPS_AND_SLATE = {
  heap: { fill: "var(--bg-surface, #fff)", stroke: INK.soft, strokeWidth: "0.8" },
  slate: { x: 84, y: 40, width: 33, height: 33, rx: 2, fill: INK.strong, opacity: 0.85, stroke: NO_OUTLINE },
  codes: { fontSize: "4", fill: INK.gold, stroke: NO_OUTLINE, textAnchor: "middle" },
} as const;

const renderHeap = (pan: Pan) => {
  const heapKey = `${pan.row},${pan.column}`;
  const heapPath = `M${centerX(pan.column) - 4} ${centerY(pan.row) + 3} L${centerX(pan.column)} ${centerY(pan.row) - 3} L${centerX(pan.column) + 4} ${centerY(pan.row) + 3} Z`;
  return <path key={heapKey} d={heapPath} {...HEAPS_AND_SLATE.heap} />;
};
const createSlateCode = (index: number) => {
  const renderOtherIndex = (otherIndex: number) => {
    const slateCodeKey = `${index},${otherIndex}`;
    const slateCode = { x: 89 + otherIndex * 6, y: 46 + index * 6 };
    return (
      <text key={slateCodeKey} {...slateCode}>
        {zigCode({ row: index, column: otherIndex })}
      </text>
    );
  };
  return map(range(SIDE - index), renderOtherIndex);
};

function HeapsAndSlate() {
  const heaps = map(ZIG, renderHeap);
  const slateCodes = flatMap(range(SIDE), createSlateCode);
  return (
    <>
      {heaps}
      <rect {...HEAPS_AND_SLATE.slate} />
      <g {...HEAPS_AND_SLATE.codes}>{slateCodes}</g>
    </>
  );
}

const whenOne = () => (
  <>
    <Windmill />
    <Field />
  </>
);
const whenTwo = () => (
  <>
    <Field />
    <Heads />
  </>
);
const whenThree = () => (
  <>
    <Field />
    <Heads />
    <RowRope />
  </>
);
const whenFour = () => (
  <>
    <Field />
    <Heads />
    <ZigCord />
  </>
);
const whenFive = () => (
  <>
    <Field />
    <ZigCord />
    <HeapsAndSlate />
  </>
);
const otherwiseRack = () => <Rack />;

export function SaltPansDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseRack);
}
