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

export const gridOf = ({ grid }: Spec): Q[] => map(grid, parseQ);

const baseCentre = ({ base, grid }: Spec) => numQ(addQ(parseQ(base), mulQ(q(4), parseQ(grid[0]))));

export function focusOf(spec: Spec, state: SessionState, post: string): number {
  const { steps } = spec;
  const step = steps[state.step] ?? steps[0];
  const level = (id: string) => numSurd(state.levels[id]);
  return match(step)
    .with({ kind: "higher" }, ({ basin, ask }) => (basin === post ? (numSurd(parseSurd(ask)) + level(post)) / 2 : level(post)))
    .with({ kind: "judge" }, ({ focus }) => (focus ? numSurd(parseSurd(focus)) : baseCentre(spec)))
    .with({ kind: "compare" }, ({ left, right }) => (level(left) + level(right)) / 2)
    .with({ kind: "sum" }, ({ c, ask }) => (c === post ? numSurd(parseSurd(ask)) : level(post)))
    .with({ kind: "rope" }, () => (state.rope ? numSurd(state.rope) : level(post)))
    .with({ kind: "fill" }, () => level(post))
    .exhaustive();
}

export const windowFor = (spec: Spec, state: SessionState, post: string): Q[] =>
  windowOf(gridOf(spec), state.zoom, parseQ(spec.base), focusOf(spec, state, post), state.count);
