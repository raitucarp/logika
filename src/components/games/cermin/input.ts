import { constant, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import { exists } from "./hall-world";
import type { Controller } from "./controller";
import type { SessionState, Target } from "./state";
import type { Specification, CabinetSpecification, ItemSpecification } from "./types";
import type * as THREE from "three";
import type { GuardedAction } from "../engine/types";

const NEXT = ["ArrowRight", "ArrowDown"];
const PREVIOUS = ["ArrowLeft", "ArrowUp"];

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const toCabinetTarget = ({ id }: CabinetSpecification) => ({ cab: id });
const toItemTarget = ({ id }: ItemSpecification) => ({ item: id });
const toSpotTarget = (spot: number) => ({ spot });
const isInNext = (pressedKey: string) => NEXT.includes(pressedKey);
const isInPrevious = (pressedKey: string) => PREVIOUS.includes(pressedKey);

/** Maps pointer and keyboard input to controller actions. */
export function createInput(
  stage: IsometricStage,
  specification: Specification,
  state: SessionState,
  controller: Controller
) {
  /** Pick targets: everything except cabinets that no longer exist. */
  const { hoverAt, tap, select, tapSign } = controller;
  const { cabinets, items, spots } = specification;
  const { root, pick } = stage;
  const live = () => {
    const isLiveTarget = ({ userData }: THREE.Object3D) => !userData.cab || exists(state.world, userData.cab);
    return filter(root.children, isLiveTarget);
  };
  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const data = pick(clientX, clientY, live())?.userData;
    return data ? { cab: data.cab, sign: data.sign, item: data.item, spot: data.spot, action: data.action } : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => tap(target);
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  /** Everything the keyboard cursor can visit, in a fixed order. */
  const targets = (): Target[] => {
    const isExistingCabinet = ({ id }: CabinetSpecification) => exists(state.world, id);
    return [
      ...map(filter(cabinets, isExistingCabinet), toCabinetTarget),
      ...map(items, toItemTarget),
      ...map(range((spots ?? []).length), toSpotTarget),
      { action: "check" },
      { action: "declare" },
    ];
  };

  const step = (cursorStep: number) => {
    const list = targets();
    state.cursor = (((state.cursor + cursorStep) % list.length) + list.length) % list.length;
    hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const digit = Number(key);
    const isExistingCabinet = ({ id }: CabinetSpecification) => exists(state.world, id);
    const order = filter(cabinets, isExistingCabinet);
    const checkHall = () => tap({ action: "check" });
    const declareParadox = () => tap({ action: "declare" });
    const clearSelection = () => select(null);
    const tapCursorTarget = () => tap(targets()[state.cursor] ?? null);
    const whenInNext = () => step(1);
    const whenInPrevious = () => step(-1);
    const tapDigitSign = () => tapSign(order[digit - 1].id);
    return match(key)
      .with("Enter", handled(checkHall))
      .with("x", "X", handled(declareParadox))
      .with("Escape", handled(clearSelection))
      .with(" ", handled(tapCursorTarget))
      .when(isInNext, whenInNext)
      .when(isInPrevious, whenInPrevious)
      .when(constant(digit >= 1 && digit <= order.length), handled(tapDigitSign))
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
