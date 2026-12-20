import * as THREE from "three";
import { constant, filter } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Acts } from "./acts";
import type { Flow } from "./flow";
import type { Probe } from "./probe";
import { sameTarget, type SessionState, type Target } from "./state";
import { fill } from "./text";
import type { Labels, Specification } from "./types";
import type { Verdicts } from "./verdicts";
import type { GuardedAction, StepDirection } from "../engine/types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (node: THREE.Object3D | null): boolean => !node || (node.visible && shownChain(node.parent));

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

export interface InputDependencies {
  readonly stage: IsometricStage;
  readonly specification: Specification;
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

const isStepPlaque = (id: string) => !id.startsWith("zoom");

/**
 * Maps pointer and keyboard input to the actions. Keys: + and − zoom the
 * posts, and the digits 1–9 press the step's plaques in order (levers,
 * verdicts, days, the rope knot, "impossible").
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, specification, labels, state, flow, acts, probe, verdicts, pressPlaque, onHover, plaqueIds } =
    dependencies;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return userData.mark || userData.plaque ? { mark: userData.mark, plaque: userData.plaque } : null;
  };

  const zoom = (direction: StepDirection) => {
    if (state.isDone) return;
    const next = Math.min(specification.grid.length - 1, Math.max(0, state.zoom + direction));
    if (next === state.zoom) return flow.toast(direction > 0 ? labels.zoomMax : labels.zoomMin, "info");
    state.zoom = next;
    flow.toast(fill(labels.zoomNote, { s: specification.grid[next] }), "info");
    flow.synchronize();
  };

  const plaque = (id: string) => {
    pressPlaque(id);
    const whenZoomIn = () => zoom(1);
    const whenZoomOut = () => zoom(-1);
    const whenTool = (toolId: `tool:${string}`) => acts.chooseTool(Number(toolId.slice(5)));
    const otherwiseStepPlaque = (plaqueId: string) => {
      const whenFill = () => (plaqueId === "claim" ? acts.claim() : undefined);
      const otherwisePressVerdict = () => verdicts.press(plaqueId);
      return match(flow.step().kind).with("fill", whenFill).otherwise(otherwisePressVerdict);
    };
    match(id)
      .with("zoom:in", whenZoomIn)
      .with("zoom:out", whenZoomOut)
      .with(P.string.startsWith("tool:"), whenTool)
      .otherwise(otherwiseStepPlaque);
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.plaque) return plaque(target.plaque);
    if (target.mark) probe.click(target.mark.post, target.mark.index);
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => {
      if (sameTarget(target, state.hover) || (!target && !state.hover)) return;
      state.hover = target;
      onHover();
    };
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const steps = () => filter(plaqueIds(), isStepPlaque);

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const isPlaqueKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= steps().length;
    const whenPlaqueKey = (pressedKey: string) => {
      const pressKeyedPlaque = () => plaque(steps()[Number(pressedKey) - 1]);
      return handled(pressKeyedPlaque)();
    };
    const whenZoomIn = () => zoom(1);
    const zoomPostsOut = () => zoom(-1);
    return match(key)
      .when(isPlaqueKey, whenPlaqueKey)
      .with("+", "=", handled(whenZoomIn))
      .with("-", "_", handled(zoomPostsOut))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
