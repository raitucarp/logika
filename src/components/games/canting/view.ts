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
export function glowFor(spec: Spec, state: SessionState, t: Target | null): Glow | null {
  if (!t || state.done || state.busy) return null;
  const kind = spec.steps[state.step].kind;
  return match({ kind, t })
    .with({ kind: "paint", t: { kind: "cell", col: P.string, row: P.string } }, ({ t: c }) => ({ kind: "cell" as const, col: c.col, row: c.row }))
    .with({ kind: P.union("inspect", "cut"), t: { col: P.string } }, ({ t: c }) => (state.cut.includes(c.col) ? null : { kind: "col" as const, col: c.col }))
    .with({ kind: "image", t: { row: P.string } }, ({ t: c }) => ({ kind: "row" as const, row: c.row }))
    .otherwise(() => null);
}

export function syncScene(scene: Scene, spec: Spec, labels: Labels, state: SessionState, animate: boolean) {
  const step = spec.steps[state.step];
  const cloth = clothOf(spec, state.step);
  const [main, twin] = scene.views;
  main.setDots(state.dots, state.fixed, animate);
  if (step.kind === "paint" && step.counts) {
    const counts = step.counts;
    main.setChips(fromPairs(map(Object.keys(counts), (r) => [r, countStatus(cloth.cols, state.dots, r, counts[r])])));
  }
  main.setFaults(state.found);
  main.setMarks(state.marked);
  main.setCut(state.cut, animate);
  main.setDyed(state.dyed, animate);
  twin?.setDots(state.dots, [], false);
  twin?.setDyed(state.dyed, false);
  scene.panel.show(panelOf(spec, labels, state, scene.plan.panel.chars, scene.plan.panel.compact));
  syncHover(scene, spec, state);
}

export function syncHover(scene: Scene, spec: Spec, state: SessionState) {
  const glow = glowFor(spec, state, state.hover);
  scene.views[0]?.setGlow(glow);
  scene.aimCanting(glow?.kind === "cell" ? (glow.col ?? null) : null, glow?.kind === "cell" ? (glow.row ?? null) : null);
  scene.panel.highlight(state.hover?.kind === "button" ? (state.hover.id ?? null) : null);
}
