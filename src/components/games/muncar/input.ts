import * as THREE from "three";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import type { Actions } from "./act";
import { crateAt } from "./board";
import type { Checking } from "./checking";
import type { Flow } from "./flow";
import { slipAt } from "./geo";
import { stepTo } from "./path";
import type { ShedChoice } from "./rules";
import type { Scene } from "./scene";
import type { SessionState, Target } from "./state";
import type { Dir, Labels } from "./types";

/** Is the object and every ancestor visible? (The picker only checks the hit mesh itself.) */
const shownChain = (o: THREE.Object3D | null): boolean => !o || (o.visible && shownChain(o.parent));

/** Keys for the eight steps: arrows and W/A/S/D for the screen directions, Q/E/Z/C for the grid lines. */
const KEYS: Record<string, Dir> = {
  ArrowUp: [1, 1], w: [1, 1], ArrowDown: [-1, -1], s: [-1, -1],
  ArrowLeft: [-1, 1], a: [-1, 1], ArrowRight: [1, -1], d: [1, -1],
  q: [0, 1], e: [1, 0], z: [-1, 0], c: [0, -1],
};

export interface InputDeps {
  stage: IsoStage;
  labels: Labels;
  state: SessionState;
  flow: Flow;
  scene: Scene;
  act: Actions;
  checking: Checking;
  onHover: () => void;
}

/**
 * Maps pointer and keyboard input to actions. A tap on a neighbouring tile
 * steps (and pushes a crate standing there); a tap on a farther free tile
 * walks there; plaques, shed crates and far stalls answer taps of their own.
 * Keys step, U or Backspace undoes, Escape cancels, digits press plaques.
 */
export function createInput(d: InputDeps) {
  const { stage, labels, state, flow, scene, act, checking } = d;

  const targetAt = (p: StagePointer): Target | null => {
    const hit = stage.pick(p.clientX, p.clientY);
    const u = hit && shownChain(hit) ? hit.userData : null;
    if (u?.plaque) return { plaque: u.plaque };
    if (typeof u?.shed === "number") return { shed: u.shed };
    if (typeof u?.far === "number") return { far: u.far };
    const crate = u?.crate ? find(state.board.crates, (c) => c.id === u.crate) : undefined;
    if (crate) return { tile: crate.at };
    const ground = stage.pickGround(p.clientX, p.clientY);
    return ground ? { tile: slipAt(scene.site.worldToLocal(ground.clone())) } : null;
  };

  const plaque = (id: string) => {
    scene.plaques.press(id);
    match(id)
      .with("undo", () => act.undo())
      .with("check", () => checking.toggle())
      .otherwise((x) => act.chooseShed(x.replace("shed:", "") as ShedChoice));
  };

  const tap = (t: Target | null) => {
    if (!t || state.done) return;
    if (t.plaque) return plaque(t.plaque);
    if (state.checking) return checking.pick(t);
    if (t.shed !== undefined) return act.pickShed(t.shed);
    if (state.shedPick !== null) {
      state.shedPick = null;
      flow.sync();
    }
    if (!t.tile || !flow.idle()) return;
    const dir = stepTo(state.board, t.tile);
    if (dir) return act.stepDir(dir);
    if (crateAt(state.board, t.tile)) return flow.toast(labels.notNear, "info");
    void act.walkTo(t.tile);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    match(p.kind)
      .with("move", () => {
        state.hover = targetAt(p);
        d.onHover();
      })
      .with("down", () => tap(targetAt(p)))
      .with("up", () => undefined)
      .exhaustive();
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const dir = KEYS[key] ?? KEYS[key.toLowerCase()];
    if (dir) {
      act.stepDir(dir);
      return true;
    }
    return match(key)
      .with("u", "U", "Backspace", () => {
        act.undo();
        return true;
      })
      .with("Escape", () => {
        Object.assign(state, { checking: null, shedPick: null });
        flow.sync();
        return true;
      })
      .when((k) => /^[1-3]$/.test(k) && Number(k) <= scene.plaques.ids().length, (k) => {
        plaque(scene.plaques.ids()[Number(k) - 1]);
        return true;
      })
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
