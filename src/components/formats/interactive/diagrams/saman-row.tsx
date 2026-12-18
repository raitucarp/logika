import React from "react";
import { countBy, filter, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { DiagramStepProps } from "./diagram-step";

const RED = "var(--accent-primary)";
const GOLD = "var(--accent-gold)";
const INK = "var(--ink-secondary)";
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

/** A kerawang mat seen from the front: a flat strip with a zigzag border; `rim` marks it empty or shared. */
function Mat({ x, rim }: { readonly x: number; readonly rim?: Rim }) {
  const stroke = match(rim)
    .with("empty", () => GOLD)
    .with("shared", () => RED)
    .otherwise(() => INK);
  const matDash = rim === "empty" ? "2.5 2" : undefined;
  return (
    <g>
      <rect x={x - MAT_W / 2} y={BASE} width={MAT_W} height={5} rx={1.2} stroke={stroke} strokeWidth="1.6" strokeDasharray={matDash} />
      <path d={`M${x - 7} ${BASE + 2.5} l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4 l2.3 -1.4 l2.3 1.4`} stroke={GOLD} strokeWidth="1" />
    </g>
  );
}

/** A kneeling Saman dancer: head with a red headband, a body leaning by `lean`. */
function Dancer({ x, lean = 0 }: { readonly x: number; readonly lean?: number }) {
  const top = BASE - 16;
  return (
    <g transform={`rotate(${lean} ${x} ${BASE})`}>
      <path d={`M${x - 4.5} ${BASE} L${x - 3} ${top + 6} H${x + 3} L${x + 4.5} ${BASE}`} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx={x} cy={top + 2.5} r={3.2} stroke={INK} strokeWidth="1.5" />
      <path d={`M${x - 3.4} ${top + 1} H${x + 3.4}`} stroke={RED} strokeWidth="2" />
    </g>
  );
}

/** n mats with dancers: `to[j]` is the mat of dancer j; dancers sharing a mat lean apart. */
function Row({ n, to, isPerfect = false }: { readonly n: number; readonly to: number[]; readonly isPerfect?: boolean }) {
  const crowd = countBy(to);
  const mats = map(range(n), (i) => (
    <Mat key={i} x={slot(i, n)} rim={rimOf(crowd[i] ?? 0)} />
  ));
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
      <path d={`M6 ${BASE + 6} H114`} stroke={INK} strokeWidth="2" />
      {mats}
      {reaches}
    </>
  );
}

/** The empty fifth mat, rolled up and tied, lying at the end of the row. */
function Roll() {
  return (
    <g>
      <circle cx={110} cy={BASE + 1} r={4.6} stroke={GOLD} strokeWidth="1.6" />
      <circle cx={110} cy={BASE + 1} r={1.8} stroke={GOLD} strokeWidth="1" />
    </g>
  );
}

/** Steps follow the story: five mats; h (neither); g (injective); g′ with mat 5 rolled; k (surjective); f (bijective). */
export function SamanRowDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Row n={5} to={[]} />)
    .with(2, () => <Row n={5} to={[1, 1, 2, 3, 4]} />)
    .with(3, () => <Row n={5} to={[0, 1, 2, 3]} />)
    .with(4, () => (
      <g transform="translate(-12 0)">
        <Row n={4} to={[0, 1, 2, 3]} />
        <Roll />
      </g>
    ))
    .with(5, () => <Row n={4} to={[0, 1, 1, 2, 3]} />)
    .otherwise(() => <Row n={5} to={[0, 1, 2, 3, 4]} isPerfect />);
}
