import { constant, every, filter, flatMap, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Relation, RoundSpecification, StoneSpecification, RuleSpecification } from "./types";

type ComputedRelation = "length" | "divides" | "subset" | "prefix";

/**
 * Turns a round into directed edges between stones. An edge x→y says
 * "x is not above y" (x ≤ y); a strict edge says "x is below y" (x < y).
 */

export interface Edge {
  readonly x: string;
  readonly y: string;
  readonly isStrict: boolean;
}

export const valueOf = ({ value, id }: StoneSpecification) => value ?? id;

/** The non-strict comparison a computed relation reads off two values. */
export function lessEqual(relation: Relation, first: string, second: string): boolean {
  const whenSubset = () => {
    const isInSecond = (character: string) => includes(second, character);
    return every(first.split(""), isInSecond);
  };
  const whenDivides = () => Number(first) !== 0 && Number(second) % Number(first) === 0;
  const whenPrefix = () => second.startsWith(first);
  return match(relation)
    .with("subset", whenSubset)
    .with("divides", whenDivides)
    .with("length", constant(first.length <= second.length))
    .with("prefix", whenPrefix)
    .with("list", "cards", constant(false))
    .exhaustive();
}

/** Cards say exactly which stones lie below; in a linear staircase every other stone lies above. */
const cardEdges = (stones: StoneSpecification[]): Edge[] => {
  const createCardEdge = ({ id, card }: StoneSpecification) => {
    const isNotId = (stoneSpecification: StoneSpecification) => stoneSpecification.id !== id;
    const createStoneEdge = (stoneSpecification: StoneSpecification): Edge =>
      includes(card ?? [], stoneSpecification.id)
        ? { x: stoneSpecification.id, y: id, isStrict: true }
        : { x: id, y: stoneSpecification.id, isStrict: true };
    return map(filter(stones, isNotId), createStoneEdge);
  };
  return flatMap(stones, createCardEdge);
};

const computedEdges = (relation: Relation, stones: StoneSpecification[]): Edge[] => {
  const createComputedEdge = (stone: StoneSpecification) => {
    const isOtherStoneAbove = (stoneSpecification: StoneSpecification) =>
      stoneSpecification.id !== stone.id && lessEqual(relation, valueOf(stone), valueOf(stoneSpecification));
    const createEdgeToStone = ({ id }: StoneSpecification): Edge => ({ x: stone.id, y: id, isStrict: false });
    return map(filter(stones, isOtherStoneAbove), createEdgeToStone);
  };
  return flatMap(stones, createComputedEdge);
};

const isUsefulRule = ([x, relation, y]: RuleSpecification) => x !== y || relation === "<";
const createRuleEdge = ([x, relation, y]: RuleSpecification): Edge => ({ x, y, isStrict: relation === "<" });

/** Every edge of the round (a slip x ≤ x adds nothing; a slip x < x is a strict loop). */
export function edgesOf(round: RoundSpecification): Edge[] {
  const whenList = () => map(filter(round.rules ?? [], isUsefulRule), createRuleEdge);
  const whenCards = () => cardEdges(round.stones);
  const otherwiseComputed = (relation: ComputedRelation) => computedEdges(relation, round.stones);
  return match(round.relation).with("list", whenList).with("cards", whenCards).otherwise(otherwiseComputed);
}
