import * as THREE from "three";
import { filter } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Acts } from "./acts";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import { sameTarget, type SessionState, type Target } from "./state";
import { fill } from "./text";
import type { Labels, Spec } from "./types";
import type { Verdicts } from "./verdicts";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

export interface InputDeps {
  stage: IsoStage;
  spec: Spec;
  labels: Labels;
  state: SessionState;
  flow: Flow;
  acts: Acts;
  probe: Probe;
  verdicts: Verdicts;
  plaqueIds: () => string[];
  /** A pressed plaque dips for a moment. */
  pressPlaque: (id: string) => void;
  onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. Keys: + and − zoom the
 * posts, and the digits 1–9 press the step's plaques in order (levers,
 * verdicts, days, the rope knot, "impossible").
 */
export function createInput(d: InputDeps) {
  const { stage, spec, labels, state, flow, acts, probe, verdicts } = d;

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    if (!hit || !shownChain(hit)) return null;
    const u = hit.userData;
    return u.mark || u.plaque ? { mark: u.mark, plaque: u.plaque } : null;
  };

  const zoom = (dir: 1 | -1) => {
    if (state.done) return;
    const next = Math.min(spec.grid.length - 1, Math.max(0, state.zoom + dir));
    if (next === state.zoom) return flow.toast(dir > 0 ? labels.zoomMax : labels.zoomMin, "info");
    state.zoom = next;
    flow.toast(fill(labels.zoomNote, { s: spec.grid[next] }), "info");
    flow.sync();
  };

  const plaque = (id: string) => {
    d.pressPlaque(id);
    match(id)
      .with("zoom:in", () => zoom(1))
      .with("zoom:out", () => zoom(-1))
      .with(P.string.startsWith("tool:"), (t) => acts.useTool(Number(t.slice(5))))
      .otherwise((t) => (flow.step().kind === "fill" ? (t === "claim" ? acts.claim() : undefined) : verdicts.press(t)));
  };

  const tap = (t: Target | null) => {
    if (!t) return;
    if (t.plaque) return plaque(t.plaque);
    if (t.mark) probe.click(t.mark.post, t.mark.i);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => {
        if (sameTarget(t, state.hover) || (!t && !state.hover)) return;
        state.hover = t;
        d.onHover();
      })
      .with("down", () => tap(t))
      .with("up", () => undefined)
      .exhaustive();
  };

  const steps = () => filter(d.plaqueIds(), (id) => !id.startsWith("zoom"));

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .when((k) => /^[1-9]$/.test(k) && Number(k) <= steps().length, (k) => handled(() => plaque(steps()[Number(k) - 1]))())
      .with("+", "=", handled(() => zoom(1)))
      .with("-", "_", handled(() => zoom(-1)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
