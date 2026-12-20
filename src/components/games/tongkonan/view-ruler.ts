import { clamp, includes, map, sortBy } from "lodash-es";
import { parseFraction, shownFraction, valueOf } from "./fraction";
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

const markValue = (id: string) => valueOf(parseFraction(id));

/** x of a number in the window. */
export const xIn = ({ rulerLength }: RulerPlan, low: number, high: number, value: number) =>
  -rulerLength / 2 + (rulerLength * (value - low)) / (high - low);

/** The number under an x of the beam. */
export const valueAt = ({ rulerLength }: RulerPlan, low: number, high: number, x: number) =>
  low + ((x + rulerLength / 2) / rulerLength) * (high - low);

export function synchronizeRuler(scene: Scene, state: SessionState, gapText: string, isNarrow = false) {
  const { layer } = scene;
  const { plan, ruler } = layer;
  if (!ruler || plan?.zone !== "ruler") return;
  const currentPlan: RulerPlan = plan;
  const sorted = sortBy(state.marks, markValue);
  const createXValue = (id: string) => xIn(currentPlan, state.low, state.high, markValue(id));
  const xValues = map(sorted, createXValue);
  ruler.keepOnly(sorted);
  const target = state.isDone || state.isBusy ? null : state.hover;
  const placeMarkView = (id: string, index: number) => {
    const x = xValues[index];
    const left = index > 0 ? x - xValues[index - 1] : 2;
    const right = index < xValues.length - 1 ? xValues[index + 1] - x : 2;
    const width = clamp(Math.min(left, right) * (isNarrow ? 0.4 : 1) - 0.06, 0.25, 1.4);
    const flash = state.flash && includes(state.flash.ids, id) ? state.flash.tone : null;
    const markView = ruler.mark(id, shownFraction(id));
    markView.set({
      x,
      row: index % 2 === 0 ? 0 : 1,
      width,
      peg: state.pegs[id] ?? null,
      hasFlag: state.flag === id,
      ring: target?.mark === id ? "hot" : flash,
    });
    markView.setAlpha(Math.abs(x) <= currentPlan.rulerLength / 2 + 0.05 ? 1 : 0);
  };
  sorted.forEach(placeMarkView);
  const gapX = xIn(currentPlan, state.low, state.high, gapValue(state.gap));
  const isInside = Math.abs(gapX) <= currentPlan.rulerLength / 2;
  ruler.setGold(state.isGolden && isInside ? gapX : null, gapText);
  ruler.setCord(state.hasCord && isInside ? gapX : null);
}
