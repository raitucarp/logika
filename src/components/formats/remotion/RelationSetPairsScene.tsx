"use client";

import { filter, flatMap, map, range, split, trim } from "lodash-es";
import { type ActionProps } from "./stage-kit";
import { PairCards, RELATION_SET_PAIRS_SCENE } from "./relation-set-pairs-scene-parts";
import * as Drawing from "@/components/ui/Drawing";

interface CheckPassingAndIndexBelowCursorInput {
  isPassing: boolean;
  index: number;
}

interface RenderPassedCardInput {
  index: number;
  row: number;
  column: number;
}

const parseList = (raw: string | undefined) => (raw ? map(split(raw, ","), trim) : []);

interface PassedCardsProps {
  readonly baseSet: string[];
  readonly pairs: { row: number; column: number; index: number; isPassing: boolean }[];
  readonly cursor: number;
}

/** The pairs that passed the rule, gathered in the bag R. */
function PassedCards({ baseSet, pairs, cursor }: PassedCardsProps) {
  const checkPassingAndIndexBelowCursor = ({ isPassing, index }: CheckPassingAndIndexBelowCursorInput) =>
    isPassing && index < cursor;
  const passed = filter(pairs, checkPassingAndIndexBelowCursor);
  const renderPassedCard = ({ index: pairIndex, row, column }: RenderPassedCardInput, order: number) => {
    const passedCardTransform = `translate(${528 + (order % 3) * 98}, ${62 + Math.floor(order / 3) * 58})`;
    return (
      <g key={pairIndex} transform={passedCardTransform}>
        <rect {...RELATION_SET_PAIRS_SCENE.passedBox} />
        <text {...RELATION_SET_PAIRS_SCENE.passedText}>{`⟨${baseSet[row]}, ${baseSet[column]}⟩`}</text>
      </g>
    );
  };
  const passedCards = map(passed, renderPassedCard);
  return <>{passedCards}</>;
}

/** Babak 1: every pair of A² is tested against "n < m"; the ones that pass drop into the bag R. */
export function RelationSetPairsScene({ frame, labels }: ActionProps) {
  const baseSet = parseList(labels.setA);
  const length = baseSet.length;
  const createPair = (index: number) => {
    const describeTestedPair = (otherIndex: number) => ({
      row: index,
      column: otherIndex,
      index: index * length + otherIndex,
      isPassing: index < otherIndex,
    });
    return map(range(length), describeTestedPair);
  };
  const pairs = flatMap(range(length), createPair);
  const cursor = Math.max(0, Math.floor((frame - 10) / 5));

  const summaryBadge =
    cursor >= pairs.length ? (
      <Drawing.Group {...RELATION_SET_PAIRS_SCENE.summary}>
        <Drawing.Rectangle {...RELATION_SET_PAIRS_SCENE.summaryPlate} />
        <Drawing.Text {...RELATION_SET_PAIRS_SCENE.summaryText}>{labels.iffLine}</Drawing.Text>
      </Drawing.Group>
    ) : null;
  return (
    <Drawing.Canvas {...RELATION_SET_PAIRS_SCENE.canvas}>
      <Drawing.Text {...RELATION_SET_PAIRS_SCENE.poolTitle}>{labels.poolTitle}</Drawing.Text>
      <PairCards pairs={pairs} cursor={cursor} memberCount={length} baseSet={baseSet} labels={labels} />

      <Drawing.Group {...RELATION_SET_PAIRS_SCENE.rule}>
        <Drawing.Path {...RELATION_SET_PAIRS_SCENE.ruleArrow} />
        <Drawing.Text {...RELATION_SET_PAIRS_SCENE.ruleText}>{labels.ruleText}</Drawing.Text>
      </Drawing.Group>

      <Drawing.Rectangle {...RELATION_SET_PAIRS_SCENE.bag} />
      <Drawing.Text {...RELATION_SET_PAIRS_SCENE.bagTitle}>{labels.bagTitle}</Drawing.Text>
      <PassedCards baseSet={baseSet} pairs={pairs} cursor={cursor} />

      {summaryBadge}
    </Drawing.Canvas>
  );
}
