import { fromPairs, map } from "lodash-es";
import { P, match } from "ts-pattern";
import type { Glow } from "./cloth-view";
import { panelOf } from "./content";
import { countStatus } from "./rules";
import type { Scene } from "./scene";
import { clothOf, type SessionState, type Target } from "./state";
import type { Labels, Spec } from "./types";

/**
 * Brings a built workshop in step with the session state: the dots of the
 * cloth (and of the twin gawangan), the row chips, cut columns, marked
 * rows, faulty columns, the dye, the papan, and what the pointer touches.
 */

/** What the hover glow covers in a step: a cell (painting), a column (inspecting, cutting) or a row (the image). */
export function glowFor(spec: Spec, state: SessionState, target: Target | null): Glow | null {
  if (!target || state.isDone || state.isBusy) return null;
  const kind = spec.steps[state.step].kind;
  return match({ kind, t: target })
    .with({ kind: "paint", t: { kind: "cell", col: P.string, row: P.string } }, ({ t: c }) => ({ kind: "cell" as const, col: c.col, row: c.row }))
    .with({ kind: P.union("inspect", "cut"), t: { col: P.string } }, ({ t: c }) => (state.cut.includes(c.col) ? null : { kind: "col" as const, col: c.col }))
    .with({ kind: "image", t: { row: P.string } }, ({ t: c }) => ({ kind: "row" as const, row: c.row }))
    .otherwise(() => null);
}

export function syncScene(scene: Scene, spec: Spec, labels: Labels, state: SessionState, shouldAnimate: boolean) {
  const { views, panel, plan } = scene;
  const step = spec.steps[state.step];
  const cloth = clothOf(spec, state.step);
  const [main, twin] = views;
  main.setDots(state.dots, state.fixed, shouldAnimate);
  if (step.kind === "paint" && step.counts) {
    const { counts } = step;
    main.setChips(fromPairs(map(Object.keys(counts), (key) => [key, countStatus(cloth.cols, state.dots, key, counts[key])])));
  }
  main.setFaults(state.found);
  main.setMarks(state.marked);
  main.setCut(state.cut, shouldAnimate);
  main.setDyed(state.isDyed, shouldAnimate);
  twin?.setDots(state.dots, [], false);
  twin?.setDyed(state.isDyed, false);
  panel.show(panelOf(spec, labels, state, plan.panel.chars, plan.panel.isCompact));
  syncHover(scene, spec, state);
}

export function syncHover(scene: Scene, spec: Spec, state: SessionState) {
  const { views, aimCanting, panel } = scene;
  const glow = glowFor(spec, state, state.hover);
  views[0]?.setGlow(glow);
  aimCanting(glow?.kind === "cell" ? (glow.col ?? null) : null, glow?.kind === "cell" ? (glow.row ?? null) : null);
  panel.highlight(state.hover?.kind === "button" ? (state.hover.id ?? null) : null);
}
