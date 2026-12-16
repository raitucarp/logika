import { map } from "lodash-es";
import { match } from "ts-pattern";
import { windowOf } from "./marks";
import { addQ, mulQ, numQ, parseQ, q, type Q } from "./q";
import { numSurd, parseSurd } from "./surd";
import type { SessionState } from "./state";
import type { Spec } from "./types";

/**
 * Which marks each post shows. Zoom 0 shows the level's base window;
 * deeper zooms centre on what the step is about: the water line while
 * filling, the gap between Om Ilyas's mark and the water line, the middle
 * of two compared lines (so both posts show the same marks), the asked mark
 * on the canal, or the flood rope.
 */

export const gridOf = (spec: Spec): Q[] => map(spec.grid, parseQ);

const baseCentre = (spec: Spec) => numQ(addQ(parseQ(spec.base), mulQ(q(4), parseQ(spec.grid[0]))));

export function focusOf(spec: Spec, state: SessionState, post: string): number {
  const step = spec.steps[state.step] ?? spec.steps[0];
  const level = (id: string) => numSurd(state.levels[id]);
  return match(step)
    .with({ kind: "higher" }, (s) => (s.basin === post ? (numSurd(parseSurd(s.ask)) + level(post)) / 2 : level(post)))
    .with({ kind: "judge" }, (s) => (s.focus ? numSurd(parseSurd(s.focus)) : baseCentre(spec)))
    .with({ kind: "compare" }, (s) => (level(s.left) + level(s.right)) / 2)
    .with({ kind: "sum" }, (s) => (s.c === post ? numSurd(parseSurd(s.ask)) : level(post)))
    .with({ kind: "rope" }, () => (state.rope ? numSurd(state.rope) : level(post)))
    .with({ kind: "fill" }, () => level(post))
    .exhaustive();
}

export const windowFor = (spec: Spec, state: SessionState, post: string): Q[] =>
  windowOf(gridOf(spec), state.zoom, parseQ(spec.base), focusOf(spec, state, post), state.count);
