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
const handled = (fn: () => unknown) => () => {
  fn();
  return true;
};

const targetOf = (o: THREE.Object3D): Target => {
  const d = o.userData;
  return { token: d.token, basket: d.basket, station: d.station, tile: d.tile, slot: d.slot, gong: d.gong, grand: d.grand };
};

/** Maps pointer and keyboard input to controller actions; only what the current task can use is pickable. */
export function createInput(stage: IsoStage, scene: SceneHandles, state: SessionState, tasks: Tasks, ctl: Controller) {
  const pickables = (): THREE.Object3D[] => {
    const kind = tasks.current()?.kind;
    const arguing = kind === "argue";
    const crate = kind === "pack" || kind === "unpack" || kind === "sort";
    return compact([
      ...(kind === "pack" || kind === "unpack" ? map(scene.tray, "group") : []),
      ...(crate ? scene.crate.baskets : []),
      ...map([...scene.scribes.values()], "group"),
      ...scene.floor.values(),
      ...(arguing ? [...map([...scene.tiles.values()], "group"), ...scene.slots, scene.gong?.group] : []),
      scene.grand?.group,
    ]);
  };

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY, pickables());
    return hit ? targetOf(hit) : null;
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    const t = targetAt(p);
    match(p.kind)
      .with("move", () => ctl.hoverAt(t))
      .with("down", () => {
        ctl.hoverAt(t);
        ctl.tap(t);
      })
      .with("up", () => undefined)
      .exhaustive();
  };

  const step = (d: number) => {
    const list = map(pickables(), targetOf);
    if (list.length === 0) return true;
    state.cursor = (((state.cursor + d) % list.length) + list.length) % list.length;
    ctl.hoverAt(list[state.cursor] ?? null);
    return true;
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    return match(key)
      .with(" ", handled(() => ctl.tap(state.hover)))
      .with("Enter", handled(() => ctl.tap({ gong: true })))
      .with("Escape", handled(() => ctl.drop()))
      .when((k) => NEXT.includes(k), () => step(1))
      .when((k) => PREV.includes(k), () => step(-1))
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
