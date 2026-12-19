import * as THREE from "three";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Berthing } from "./berthing";
import type { Flow } from "./flow";
import type { Judging } from "./judging";
import type { Ruling } from "./ruling";
import { totalSlots } from "./slots";
import { sameTarget, type SessionState, type Target } from "./state";
import type { Labels, Spec } from "./types";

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
export function createInput(deps: InputDeps) {
  const { stage, spec, labels, state, flow, berthing, ruling, judging, width, onHover, plaqueIds } = deps;

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY);
    if (!hit || !shownChain(hit)) return null;
    const { userData } = hit;
    return userData.boat || userData.berth || userData.plaque || userData.page ? { boat: userData.boat, berth: userData.berth, plaque: userData.plaque, page: userData.page } : null;
  };

  const page = (direction: -1 | 1) => {
    if (state.isDone) return;
    const max = Math.max(0, totalSlots(spec) - width());
    state.offset = Math.min(max, Math.max(0, state.offset + direction * Math.max(1, width() - 1)));
    flow.sync();
  };

  const plaque = (id: string) =>
    match(flow.step())
      .with({ kind: "plan" }, () => (id === "claim" ? berthing.claim() : undefined))
      .with({ kind: "rule" }, () => (id === "claim" ? ruling.claim() : ruling.choose(Number(id.slice(5)))))
      .otherwise(() => judging.press(id));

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

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .when((pressedKey) => /^[1-9]$/.test(pressedKey) && Number(pressedKey) <= plaqueIds().length, (pressedKey) => handled(() => plaque(plaqueIds()[Number(pressedKey) - 1]))())
      .with("ArrowLeft", handled(() => page(-1)))
      .with("ArrowRight", handled(() => page(1)))
      .with("Escape", handled(() => {
        state.selected = null;
        flow.sync();
      }))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
