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
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

export interface InputDeps {
  readonly stage: IsoStage;
  readonly spec: Spec;
  readonly labels: Labels;
  readonly state: SessionState;
  readonly flow: Flow;
  readonly acts: Acts;
  readonly probe: Probe;
  readonly verdicts: Verdicts;
  readonly plaqueIds: () => string[];
  /** A pressed plaque dips for a moment. */
  readonly pressPlaque: (id: string) => void;
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. Keys: + and − zoom the
 * posts, and the digits 1–9 press the step's plaques in order (levers,
 * verdicts, days, the rope knot, "impossible").
 */
export function createInput(deps: InputDeps) {
  const { stage, spec, labels, state, flow, acts, probe, verdicts, pressPlaque, onHover, plaqueIds } = deps;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return userData.mark || userData.plaque ? { mark: userData.mark, plaque: userData.plaque } : null;
  };

  const zoom = (direction: 1 | -1) => {
    if (state.isDone) return;
    const next = Math.min(spec.grid.length - 1, Math.max(0, state.zoom + direction));
    if (next === state.zoom) return flow.toast(direction > 0 ? labels.zoomMax : labels.zoomMin, "info");
    state.zoom = next;
    flow.toast(fill(labels.zoomNote, { s: spec.grid[next] }), "info");
    flow.sync();
  };

  const plaque = (id: string) => {
    pressPlaque(id);
    match(id)
      .with("zoom:in", () => zoom(1))
      .with("zoom:out", () => zoom(-1))
      .with(P.string.startsWith("tool:"), (t) => acts.useTool(Number(t.slice(5))))
      .otherwise((t) => match(flow.step().kind)
        .with("fill", () => t === "claim" ? acts.claim() : undefined)
        .otherwise(() => verdicts.press(t)));
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.mark) probe.click(target.mark.post, target.mark.i);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    match(pointer.kind)
      .with("move", () => {
        if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
        state.hover = target;
        onHover();
      })
      .with("down", () => tap(target))
      .with("up", () => undefined)
      .exhaustive();
  };

  const steps = () => filter(plaqueIds(), (id) => !id.startsWith("zoom"));

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= steps().length, (pressedKey) => handled(() => plaque(steps()[Number(pressedKey) - 1]))())
      .with("+", "=", handled(() => zoom(1)))
      .with("-", "_", handled(() => zoom(-1)))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
