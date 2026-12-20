import React from "react";
import { filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import { injectiveInverse, rowerAt } from "@/components/formats/labs/pairing-alternative-math";
import type { DiagramStepProps } from "./diagram-step";
import { INK } from "./inks";
import { SEATS, HULL_Y, POSTS, screenX, pixels, Number, Mark, Hull, Thwarts } from "./jalur-seats-parts";

const renderRower = (seat: number) => <Mark key={seat} x={screenX(seat)} y={HULL_Y} clanIndex={rowerAt(seat).first} />;

interface RowersProps {
  readonly clans: readonly number[];
}

/** The rowers of every seat whose clan is listed, each drawn as its clan's mark. */
function Rowers({ clans }: RowersProps) {
  const isInClans = (seat: number) => clans.includes(rowerAt(seat).first);
  const seats = filter(range(1, SEATS + 1), isInClans);
  const rowers = map(seats, renderRower);
  return <>{rowers}</>;
}

const POSTS_SHAPES = {
  landing: { y: 59, radius: 2 },
  miss: { stroke: INK.primary, strokeWidth: "0.9" },
  post: { stroke: INK.soft, strokeWidth: "1" },
  postNumber: { y: 78, size: 3 },
  ground: { d: `M4 72 H116`, stroke: INK.soft, strokeWidth: "0.8" },
} as const;

const renderPostIndex = (postIndex: number) => {
  const rower = injectiveInverse(postIndex);
  const missPath = `M${pixels(postIndex) - 1.6} 57.4 l3.2 3.2 m0 -3.2 l-3.2 3.2`;
  const postMark = rower ? (
    <Mark x={pixels(postIndex)} {...POSTS_SHAPES.landing} clanIndex={rower.first} />
  ) : (
    <path d={missPath} {...POSTS_SHAPES.miss} />
  );
  const postPath = `M${pixels(postIndex)} 72 V62`;
  return (
    <g key={postIndex}>
      <path d={postPath} {...POSTS_SHAPES.post} />
      <Number x={pixels(postIndex)} {...POSTS_SHAPES.postNumber} content={postIndex} />
      {postMark}
    </g>
  );
};

/** Ujang's test posts for j, one per seat: a mark where some 2ⁿ3ᵐ lands, a coral cross where none does. */
function Posts() {
  const posts = map(range(1, POSTS + 1), renderPostIndex);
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

const whenOne = () => <Hull />;
const whenTwo = () => (
  <>
    <Hull />
    <Thwarts />
  </>
);
const whenThree = () => (
  <>
    <Hull />
    <Thwarts />
    <Rowers {...JALUR_SEATS_STEPS.firstClan} />
  </>
);
const whenFour = () => (
  <>
    <Hull />
    <Thwarts />
    <Rowers {...JALUR_SEATS_STEPS.twoClans} />
  </>
);
const whenFive = () => (
  <>
    <Hull />
    <Thwarts />
    <Rowers {...JALUR_SEATS_STEPS.fiveClans} />
  </>
);
const otherwiseTestPosts = () => (
  <>
    <Hull />
    <Thwarts />
    <Rowers {...JALUR_SEATS_STEPS.fiveClans} />
    <Posts />
  </>
);

export function JalurSeatsDiagram({ stepNumber }: DiagramStepProps) {
  return match(stepNumber)
    .with(1, whenOne)
    .with(2, whenTwo)
    .with(3, whenThree)
    .with(4, whenFour)
    .with(5, whenFive)
    .otherwise(otherwiseTestPosts);
}
