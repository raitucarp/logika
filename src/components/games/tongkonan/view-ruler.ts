import { clamp, includes, map, sortBy } from "lodash-es";
import { parseFrac, shownFrac, valueOf } from "./frac";
import { gapValue } from "./gap";
import type { RulerPlan } from "./plan";
import type { Scene } from "./scene";
import type { SessionState } from "./state";

/**
 * Keeps the ruler in step with the state: every drawn mark at its place in
 * the window (labels on alternating rows, click targets as wide as the gaps
 * allow), its peg, the flag, rings for hover and flashes, the gold peg and
 * the diagonal cord. Called every frame while the window zooms. `narrow`
 * (the gold peg step) keeps the click targets of the marks small, so the
 * beam between them takes the click.
 */

const v = (id: string) => valueOf(parseFrac(id));

/** x of a number in the window. */
export const xIn = ({ L }: RulerPlan, lo: number, hi: number, value: number) => -L / 2 + (L * (value - lo)) / (hi - lo);

/** The number under an x of the beam. */
export const valueAt = ({ L }: RulerPlan, lo: number, hi: number, x: number) => lo + ((x + L / 2) / L) * (hi - lo);

export function syncRuler(scene: Scene, state: SessionState, gapText: string, isNarrow = false) {
  const { layer } = scene;
  const { plan, ruler } = layer;
  if (!ruler || plan?.zone !== "ruler") return;
  const p: RulerPlan = plan;
  const sorted = sortBy(state.marks, v);
  const xs = map(sorted, (id) => xIn(p, state.lo, state.hi, v(id)));
  ruler.keepOnly(sorted);
  const target = state.isDone || state.isBusy ? null : state.hover;
  sorted.forEach((id, index) => {
    const x = xs[index];
    const left = index > 0 ? x - xs[index - 1] : 2;
    const right = index < xs.length - 1 ? xs[index + 1] - x : 2;
    const width = clamp(Math.min(left, right) * (isNarrow ? 0.4 : 1) - 0.06, 0.25, 1.4);
    const flash = state.flash && includes(state.flash.ids, id) ? state.flash.tone : null;
    const m = ruler.mark(id, shownFrac(id));
    m.set({ x, row: index % 2 === 0 ? 0 : 1, width, peg: state.pegs[id] ?? null, hasFlag: state.flag === id, ring: target?.mark === id ? "hot" : flash });
    m.setAlpha(Math.abs(x) <= p.L / 2 + 0.05 ? 1 : 0);
  });
  const g = xIn(p, state.lo, state.hi, gapValue(state.gap));
  const isInside = Math.abs(g) <= p.L / 2;
  ruler.setGold(state.isGolden && isInside ? g : null, gapText);
  ruler.setCord(state.hasCord && isInside ? g : null);
}
