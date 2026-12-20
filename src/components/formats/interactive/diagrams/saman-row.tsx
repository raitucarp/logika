import { constant, countBy, filter, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import type { DancerProps, MaterialProps, Rim, RowProps } from "./saman-row-types";

const BASE = 66;
const MATERIAL_WIDTH = 18;

/** x of mat i in a centred row of n (the picture is 120 wide). */
const slot = (index: number, slotCount: number) => 60 + (index - (slotCount - 1) / 2) * 24;

/** A mat with nobody is empty; with more than one dancer it is shared. */
const rimOf = (dancerCount: number): Rim | undefined => {
  if (dancerCount === 0) return "empty";
  return dancerCount > 1 ? "shared" : undefined;
};

const MATERIAL = {
  strip: { y: BASE, width: MATERIAL_WIDTH, height: 5, rx: 1.2, strokeWidth: "1.6" },
  border: { stroke: INK.gold, strokeWidth: "1" },
} as const;

/** A kerawang mat seen from the front: a flat strip with a zigzag border; `rim` marks it empty or shared. */
function Material({ x, rim }: MaterialProps) {
  const stroke = match(rim)
    .with("empty", constant(INK.gold))
    .with("shared", constant(INK.primary))
    .otherwise(constant(INK.soft));
  const materialDash = rim === "empty" ? "2.5 2" : undefined;
  const stripX = x - MATERIAL_WIDTH / 2;
  const borderPath = `M${x - 7} ${BASE + 2.5} l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4`;
  return (
    <g>
      <rect x={stripX} {...MATERIAL.strip} stroke={stroke} strokeDasharray={materialDash} />
      <path d={borderPath} {...MATERIAL.border} />
    </g>
  );
}

const DANCER = {
  body: { stroke: INK.soft, strokeWidth: "1.6", strokeLinejoin: "round" },
  head: { r: 3.2, stroke: INK.soft, strokeWidth: "1.5" },
  headband: { stroke: INK.primary, strokeWidth: "2" },
} as const;

/** A kneeling Saman dancer: head with a red headband, a body leaning by `lean`. */
function Dancer({ x, lean = 0 }: DancerProps) {
  const top = BASE - 16;
  const tiltTransform = `rotate(${lean} ${x} ${BASE})`;
  const bodyPath = `M${x - 4.5} ${BASE} L${x - 3} ${top + 6} H${x + 3} L${x + 4.5} ${BASE}`;
  const headCenterY = top + 2.5;
  const headbandPath = `M${x - 3.4} ${top + 1} H${x + 3.4}`;
  return (
    <g transform={tiltTransform}>
      <path d={bodyPath} {...DANCER.body} />
      <circle cx={x} cy={headCenterY} {...DANCER.head} />
      <path d={headbandPath} {...DANCER.headband} />
    </g>
  );
}

const ROW_GROUND = { d: `M6 ${BASE + 6} H114`, stroke: INK.soft, strokeWidth: "2" } as const;

/** n mats with dancers: `to[j]` is the mat of dancer j; dancers sharing a mat lean apart. */
function Row({ slotCount, to, isPerfect = false }: RowProps) {
  const crowd = countBy(to);
  const renderMaterial = (index: number) => {
    const materialRim = rimOf(crowd[index] ?? 0);
    return <Material key={index} x={slot(index, slotCount)} rim={materialRim} />;
  };
  const materials = map(range(slotCount), renderMaterial);
  const renderReach = (slotIndex: number, index: number) => {
    const sharesSameSlot = (x: number) => x === slotIndex;
    const sharingRank = filter(take(to, index), sharesSameSlot).length;
    const share = crowd[slotIndex] ?? 1;
    const offset = (sharingRank - (share - 1) / 2) * 9;
    const sway = index % 2 === 0 ? -9 : 9;
    const lean = isPerfect ? sway : offset * 1.4;
    return <Dancer key={index} x={slot(slotIndex, slotCount) + offset} lean={lean} />;
  };
  const reaches = map(to, renderReach);
  return (
    <>
      <path {...ROW_GROUND} />
      {materials}
      {reaches}
    </>
  );
}

const ROLL = {
  outer: { cx: 110, cy: BASE + 1, r: 4.6, stroke: INK.gold, strokeWidth: "1.6" },
  core: { cx: 110, cy: BASE + 1, r: 1.8, stroke: INK.gold, strokeWidth: "1" },
} as const;

/** The empty fifth mat, rolled up and tied, lying at the end of the row. */
function Roll() {
  return (
    <g>
      <circle {...ROLL.outer} />
      <circle {...ROLL.core} />
    </g>
  );
}

const SAMAN_ROW_STEPS = {
  fiveMaterials: { slotCount: 5, to: [] },
  neither: { slotCount: 5, to: [1, 1, 2, 3, 4] },
  injective: { slotCount: 5, to: [0, 1, 2, 3] },
  rolledMaterial: { transform: "translate(-12 0)" },
  withoutFifth: { slotCount: 4, to: [0, 1, 2, 3] },
  surjective: { slotCount: 4, to: [0, 1, 1, 2, 3] },
  bijective: { slotCount: 5, to: [0, 1, 2, 3, 4], isPerfect: true },
} as const;

const whenOne = () => <Row {...SAMAN_ROW_STEPS.fiveMaterials} />;
const whenTwo = () => <Row {...SAMAN_ROW_STEPS.neither} />;
const whenThree = () => <Row {...SAMAN_ROW_STEPS.injective} />;
const whenFour = () => (
  <g {...SAMAN_ROW_STEPS.rolledMaterial}>
    <Row {...SAMAN_ROW_STEPS.withoutFifth} />
    <Roll />
  </g>
);
const whenFive = () => <Row {...SAMAN_ROW_STEPS.surjective} />;
const otherwiseBijective = () => <Row {...SAMAN_ROW_STEPS.bijective} />;

/** Steps follow the story: five mats; h (neither); g (injective); g′ with mat 5 rolled; k (surjective); f (bijective). */
export function SamanRowDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseBijective);
}
