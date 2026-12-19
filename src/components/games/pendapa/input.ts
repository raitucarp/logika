import type * as THREE from "three";
import { compact, map } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Controller } from "./controller";
import type { SceneHandles } from "./scene";
import type { SessionState, Target } from "./state";
import type { Tasks } from "./tasks";

const NEXT = ["ArrowRight", "ArrowDown"];
const PREV = ["ArrowLeft", "ArrowUp"];

/** Runs a key action and reports the key as handled (so the page does not scroll). */
const handled = (action: () => unknown) => () => {
  action();
  return true;
};

const targetOf = (node: THREE.Object3D): Target => {
  const { userData } = node;
  return { token: userData.token, basket: userData.basket, station: userData.station, tile: userData.tile, slot: userData.slot, gong: userData.gong, grand: userData.grand };
};

/** Maps pointer and keyboard input to controller actions; only what the current task can use is pickable. */
export function createInput(stage: IsoStage, scene: SceneHandles, state: SessionState, tasks: Tasks, controller: Controller) {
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
    match(pointer.kind)
      .with("move", () => hoverAt(target))
      .with("down", () => {
        hoverAt(target);
        tap(target);
      })
      .with("up", () => undefined)
      .exhaustive();
  };

  const step = (d: number) => {
    const list = map(pickables(), targetOf);
    if (list.length === 0) return true;
    state.cursor = (((state.cursor + d) % list.length) + list.length) % list.length;
    hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.isDone) return false;
    return match(key)
      .with(" ", handled(() => tap(state.hover)))
      .with("Enter", handled(() => tap({ gong: true })))
      .with("Escape", handled(() => drop()))
      .when((pressedKey) => NEXT.includes(pressedKey), () => step(1))
      .when((pressedKey) => PREV.includes(pressedKey), () => step(-1))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
