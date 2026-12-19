import React from "react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { jInverse, rowerAt } from "@/components/formats/labs/pal-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { SEATS, HULL_Y, POSTS, sx, px, Num, Mark, Hull, Thwarts } from "./jalur-seats-parts";

/** The rowers of every seat whose clan is listed, each drawn as its clan's mark. */
function Rowers({ clans }: { readonly clans: readonly number[] }) {
  const seats = filter(range(1, SEATS + 1), (s) => clans.includes(rowerAt(s).n));
  const rowers = map(seats, (s) => <Mark key={s} x={sx(s)} y={HULL_Y} n={rowerAt(s).n} />);
  return <>{rowers}</>;
}

const POSTS_SHAPES = {
  landing: { y: 59, r: 2 },
  miss: { stroke: INK.primary, strokeWidth: "0.9" },
  post: { stroke: INK.soft, strokeWidth: "1" },
  postNumber: { y: 78, size: 3 },
  ground: { d: `M4 72 H116`, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

/** Ujang's test posts for j, one per seat: a mark where some 2ⁿ3ᵐ lands, a coral cross where none does. */
function Posts() {
  const posts = map(range(1, POSTS + 1), (k) => {
    const p = jInverse(k);
    const missPath = `M${px(k) - 1.6} 57.4 l3.2 3.2 m0 -3.2 l-3.2 3.2`;
    const postMark = p ? <Mark x={px(k)} {...POSTS_SHAPES.landing} n={p.n} /> : <path d={missPath} {...POSTS_SHAPES.miss} />;
    const postPath = `M${px(k)} 72 V62`;
    return (
      <g key={k}>
        <path d={postPath} {...POSTS_SHAPES.post} />
        <Num x={px(k)} {...POSTS_SHAPES.postNumber} v={k} />
        {postMark}
      </g>
    );
  });
  return (
    <>
      <path {...POSTS_SHAPES.ground} />
      {posts}
    </>
  );
}

const JALUR_SEATS_STEPS = {
  firstClan: { clans: [0] },
  twoClans: { clans: [0, 1] },
  fiveClans: { clans: [0, 1, 2, 3, 4] },
} as const;

export function JalurSeatsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, () => <Hull />)
    .with(2, () => (
      <>
        <Hull />
        <Thwarts />
      </>
    ))
    .with(3, () => (
      <>
        <Hull />
        <Thwarts />
        <Rowers {...JALUR_SEATS_STEPS.firstClan} />
      </>
    ))
    .with(4, () => (
      <>
        <Hull />
        <Thwarts />
        <Rowers {...JALUR_SEATS_STEPS.twoClans} />
      </>
    ))
    .with(5, () => (
      <>
        <Hull />
        <Thwarts />
        <Rowers {...JALUR_SEATS_STEPS.fiveClans} />
      </>
    ))
    .otherwise(() => (
      <>
        <Hull />
        <Thwarts />
        <Rowers {...JALUR_SEATS_STEPS.fiveClans} />
        <Posts />
      </>
    ));
}
