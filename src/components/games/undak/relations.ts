import { every, filter, flatMap, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import type { Relation, RoundSpec, StoneSpec } from "./types";

/**
 * Turns a round into directed edges between stones. An edge x→y says
 * "x is not above y" (x ≤ y); a strict edge says "x is below y" (x < y).
 */

export interface Edge {
  x: string;
  y: string;
  strict: boolean;
}

export const valueOf = (s: StoneSpec) => s.value ?? s.id;

/** The non-strict comparison a computed relation reads off two values. */
export function lessEq(relation: Relation, a: string, b: string): boolean {
  return match(relation)
    .with("subset", () => every(a.split(""), (ch) => includes(b, ch)))
    .with("divides", () => Number(a) !== 0 && Number(b) % Number(a) === 0)
    .with("length", () => a.length <= b.length)
    .with("prefix", () => b.startsWith(a))
    .with("list", "cards", () => false)
    .exhaustive();
}

/** Cards say exactly which stones lie below; in a linear staircase every other stone lies above. */
const cardEdges = (stones: StoneSpec[]): Edge[] =>
  flatMap(stones, (s) =>
    map(
      filter(stones, (o) => o.id !== s.id),
      (o): Edge => (includes(s.card ?? [], o.id) ? { x: o.id, y: s.id, strict: true } : { x: s.id, y: o.id, strict: true })
    )
  );

const computedEdges = (relation: Relation, stones: StoneSpec[]): Edge[] =>
  flatMap(stones, (s) =>
    map(
      filter(stones, (o) => o.id !== s.id && lessEq(relation, valueOf(s), valueOf(o))),
      (o): Edge => ({ x: s.id, y: o.id, strict: false })
    )
  );

/** Every edge of the round (a slip x ≤ x adds nothing; a slip x < x is a strict loop). */
export function edgesOf(round: RoundSpec): Edge[] {
  return match(round.relation)
    .with("list", () =>
      map(
        filter(round.rules ?? [], ([x, rel, y]) => x !== y || rel === "<"),
        ([x, rel, y]): Edge => ({ x, y, strict: rel === "<" })
      )
    )
    .with("cards", () => cardEdges(round.stones))
    .otherwise((relation) => computedEdges(relation, round.stones));
}
