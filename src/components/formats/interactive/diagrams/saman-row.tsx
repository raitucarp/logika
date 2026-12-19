import React from "react";
import { countBy, filter, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";

const BASE = 66;
const MAT_W = 18;

/** x of mat i in a centred row of n (the picture is 120 wide). */
const slot = (i: number, n: number) => 60 + (i - (n - 1) / 2) * 24;

type Rim = "empty" | "shared";

/** A mat with nobody is empty; with more than one dancer it is shared. */
const rimOf = (dancerCount: number): Rim | undefined => {
  if (dancerCount === 0) return "empty";
  return dancerCount > 1 ? "shared" : undefined;
};

const MAT = {
  strip: { y: BASE, width: MAT_W, height: 5, rx: 1.2, strokeWidth: "1.6" },
  border: { stroke: INK.gold, strokeWidth: "1" },
} as const;

/** A kerawang mat seen from the front: a flat strip with a zigzag border; `rim` marks it empty or shared. */
function Mat({ x, rim }: { readonly x: number; readonly rim?: Rim }) {
  const stroke = match(rim)
    .with("empty", () => INK.gold)
    .with("shared", () => INK.primary)
    .otherwise(() => INK.soft);
  const matDash = rim === "empty" ? "2.5 2" : undefined;
  const stripX = x - MAT_W / 2;
  const borderPath = `M${x - 7} ${BASE + 2.5} l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4`;
  return (
    <g>
      <rect x={stripX} {...MAT.strip} stroke={stroke} strokeDasharray={matDash} />
      <path d={borderPath} {...MAT.border} />
    </g>
  );
}

const DANCER = {
  body: { stroke: INK.soft, strokeWidth: "1.6", strokeLinejoin: "round" },
  head: { r: 3.2, stroke: INK.soft, strokeWidth: "1.5" },
  headband: { stroke: INK.primary, strokeWidth: "2" },
} as const;

/** A kneeling Saman dancer: head with a red headband, a body leaning by `lean`. */
function Dancer({ x, lean = 0 }: { readonly x: number; readonly lean?: number }) {
  const top = BASE - 16;
  const tiltTransform = `rotate(${lean} ${x} ${BASE})`;
  const bodyPath = `M${x - 4.5} ${BASE} L${x - 3} ${top + 6} H${x + 3} L${x + 4.5} ${BASE}`;
  const headCy = top + 2.5;
  const headbandPath = `M${x - 3.4} ${top + 1} H${x + 3.4}`;
  return (
    <g transform={tiltTransform}>
      <path d={bodyPath} {...DANCER.body} />
      <circle cx={x} cy={headCy} {...DANCER.head} />
      <path d={headbandPath} {...DANCER.headband} />
    </g>
  );
}

const ROW_GROUND = { d: `M6 ${BASE + 6} H114`, stroke: INK.soft, strokeWidth: "2" } as const;

/** n mats with dancers: `to[j]` is the mat of dancer j; dancers sharing a mat lean apart. */
function Row({ n, to, isPerfect = false }: { readonly n: number; readonly to: readonly number[]; readonly isPerfect?: boolean }) {
  const crowd = countBy(to);
  const mats = map(range(n), (i) => {
    const matRim = rimOf(crowd[i] ?? 0);
    return <Mat key={i} x={slot(i, n)} rim={matRim} />;
  });
  const reaches = map(to, (m, j) => {
    const k = filter(take(to, j), (x) => x === m).length;
    const share = crowd[m] ?? 1;
    const offset = (k - (share - 1) / 2) * 9;
    const sway = j % 2 === 0 ? -9 : 9;
    const lean = isPerfect ? sway : offset * 1.4;
    return <Dancer key={j} x={slot(m, n) + offset} lean={lean} />;
  });
  return (
    <>
      <path {...ROW_GROUND} />
      {mats}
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
  fiveMats: { n: 5, to: [] },
  neither: { n: 5, to: [1, 1, 2, 3, 4] },
  injective: { n: 5, to: [0, 1, 2, 3] },
  rolledMat: { transform: "translate(-12 0)" },
  withoutFifth: { n: 4, to: [0, 1, 2, 3] },
  surjective: { n: 4, to: [0, 1, 1, 2, 3] },
  bijective: { n: 5, to: [0, 1, 2, 3, 4], isPerfect: true },
} as const;

/** Steps follow the story: five mats; h (neither); g (injective); g′ with mat 5 rolled; k (surjective); f (bijective). */
export function SamanRowDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Row {...SAMAN_ROW_STEPS.fiveMats} />)
    .with(2, () => <Row {...SAMAN_ROW_STEPS.neither} />)
    .with(3, () => <Row {...SAMAN_ROW_STEPS.injective} />)
    .with(4, () => (
      <g {...SAMAN_ROW_STEPS.rolledMat}>
        <Row {...SAMAN_ROW_STEPS.withoutFifth} />
        <Roll />
      </g>
    ))
    .with(5, () => <Row {...SAMAN_ROW_STEPS.surjective} />)
    .otherwise(() => <Row {...SAMAN_ROW_STEPS.bijective} />);
}
