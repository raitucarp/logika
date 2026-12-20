import type * as THREE from "three";
import { compact, constant, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsometricStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SceneHandles } from "./scene";
import type { SessionState, Target } from "./state";
import type { Tasks } from "./tasks";
import type { GuardedAction } from "../engine/types";

const NEXT = ["ArrowRight", "ArrowDown"];
const PREVIOUS = ["ArrowLeft", "ArrowUp"];

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: GuardedAction) => () => {
  action();
  return true;
};

const targetOf = (node: THREE.Object3D): Target => {
  const { userData } = node;
  return {
    token: userData.token,
    basket: userData.basket,
    station: userData.station,
    tile: userData.tile,
    slot: userData.slot,
    gong: userData.gong,
    grand: userData.grand,
  };
};

const isInNext = (pressedKey: string) => NEXT.includes(pressedKey);
const isInPrevious = (pressedKey: string) => PREVIOUS.includes(pressedKey);

/** Maps pointer and keyboard input to controller actions; only what the current task can use is pickable. */
export function createInput(
  stage: IsometricStage,
  scene: SceneHandles,
  state: SessionState,
  tasks: Tasks,
  controller: Controller
) {
  const { crate, scribes } = scene;
  const { hoverAt, tap, drop } = controller;
  const pickables = (): THREE.Object3D[] => {
    const kind = tasks.current()?.kind;
    const isArguing = kind === "argue";
    const isCrate = kind === "pack" || kind === "unpack" || kind === "sort";
    return compact([
      ...(kind === "pack" || kind === "unpack" ? map(scene.tray, "group") : []),
      ...(isCrate ? crate.baskets : []),
      ...map([...scribes.values()], "group"),
      ...scene.floor.values(),
      ...(isArguing ? [...map([...scene.tiles.values()], "group"), ...scene.slots, scene.gong?.group] : []),
      scene.grand?.group,
    ]);
  };

  const targetAt = ({ clientX, clientY }: StagePointer): Target | null => {
    const hit = stage.pick(clientX, clientY, pickables());
    return hit ? targetOf(hit) : null;
  };

  const onPointer = (pointer: StagePointer) => {
    if (state.isDone) return;
    const target = targetAt(pointer);
    const whenMove = () => hoverAt(target);
    const whenDown = () => {
      hoverAt(target);
      tap(target);
    };
    match(pointer.kind).with("move", whenMove).with("down", whenDown).with("up", constant(undefined)).exhaustive();
  };

  const step = (cursorShift: number) => {
    const list = map(pickables(), targetOf);
    if (list.length === 0) return true;
    state.cursor = (((state.cursor + cursorShift) % list.length) + list.length) % list.length;
    hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    const tapHovered = () => tap(state.hover);
    const strikeGong = () => tap({ gong: true });
    const dropToken = () => drop();
    const whenInNext = () => step(1);
    const whenInPrevious = () => step(-1);
    return match(key)
      .with(" ", handled(tapHovered))
      .with("Enter", handled(strikeGong))
      .with("Escape", handled(dropToken))
      .when(isInNext, whenInNext)
      .when(isInPrevious, whenInPrevious)
      .otherwise(constant(false));
  };

  return { onPointer, onKey };
}
