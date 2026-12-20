import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Berthing } from "./berthing";
import type { Flow } from "./flow";
import type { Judging } from "./judging";
import type { Ruling } from "./ruling";
import { totalSlots } from "./slots";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Labels, Specification } from "./types";
import { constant } from "lodash-es";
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
  readonly berthing: Berthing;
  readonly ruling: Ruling;
  readonly judging: Judging;
  readonly width: () => number;
  readonly plaqueIds: () => string[];
  readonly onHover: () => void;
}

/**
 * Maps pointer and keyboard input to the actions. Keys: the arrow keys turn
 * the window of slots, Escape drops the selected boat, and the digits 1–9
 * press the plaques in order (rule cards, verdicts, chain buttons).
 */
export function createInput(dependencies: InputDependencies) {
  const { stage, specification, labels, state, flow, berthing, ruling, judging, width, onHover, plaqueIds } =
    dependencies;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return userData.boat || userData.berth || userData.plaque || userData.page
      ? { boat: userData.boat, berth: userData.berth, plaque: userData.plaque, page: userData.page }
      : null;
  };

  const page = (direction: StepDirection) => {
    if (state.isDone) return;
    const max = Math.max(0, totalSlots(specification) - width());
    state.offset = Math.min(max, Math.max(0, state.offset + direction * Math.max(1, width() - 1)));
    flow.synchronize();
  };

  const plaque = (id: string) => {
    const whenPlan = () => (id === "claim" ? berthing.claim() : undefined);
    const whenRule = () => (id === "claim" ? ruling.claim() : ruling.choose(Number(id.slice(5))));
    const otherwisePressJudging = () => judging.press(id);
    return match(flow.step())
      .with({ kind: "plan" }, whenPlan)
      .with({ kind: "rule" }, whenRule)
      .otherwise(otherwisePressJudging);
  };

  const tap = (target: Target | null) => {
    if (!target) return;
    if (target.page) return page(target.page);
    if (target.plaque) return plaque(target.plaque);
    const step = flow.step();
    if (step.kind !== "plan") return flow.idle() ? flow.toast(labels.boatIdle, "info") : undefined;
    if (target.boat) return berthing.clickBoat(target.boat.isle, target.boat.id);
    if (target.berth?.id) return berthing.clickBerth(target.berth.isle, target.berth.id);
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

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const isPlaqueKey = (pressedKey: string) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= plaqueIds().length;
    const whenPlaqueKey = (pressedKey: string) => {
      const pressKeyedPlaque = () => plaque(plaqueIds()[Number(pressedKey) - 1]);
      return handled(pressKeyedPlaque)();
    };
    const showPreviousPage = () => page(-1);
    const showNextPage = () => page(1);
    const deselectBoat = () => {
      state.selected = null;
      flow.synchronize();
    };
    return match(key)
      .when(isPlaqueKey, whenPlaqueKey)
      .with("ArrowLeft", handled(showPreviousPage))
      .with("ArrowRight", handled(showNextPage))
      .with("Escape", handled(deselectBoat))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
