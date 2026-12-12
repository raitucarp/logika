import type * as THREE from "three";
import { filter, includes } from "lodash-es";
import { match, P } from "ts-pattern";
import type { IsoStage, StagePointer } from "../engine";
import { sameTile, type Tile } from "./rules";
import { moveCursor, springOf, type SessionState } from "./state";
import type { Controller } from "./controller";
import type { SceneHandles } from "./scene";
import type { Spec } from "./types";

interface Hit {
  tile?: Tile;
  spring?: string;
  action?: string;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Maps pointer and keyboard input to controller actions (click, drag-and-drop, keys). */
export function createInput(stage: IsoStage, spec: Spec, state: SessionState, scene: SceneHandles, ctl: Controller) {
  const targets = (): THREE.Object3D[] => {
    const held = state.held ? scene.shrines.get(state.held)?.group : undefined;
    return filter(stage.root.children, (c) => c !== held);
  };
  const hitAt = (p: StagePointer): Hit => {
    const obj = stage.pick(p.clientX, p.clientY, targets());
    return (obj?.userData ?? {}) as Hit;
  };
  /** Board tile under a hit: a tile, a crop, or a placed spring. */
  const tileOf = (hit: Hit): Tile | null => hit.tile ?? (hit.spring ? (springOf(state, hit.spring)?.at ?? null) : null);

  const onDown = (hit: Hit) =>
    match({ hit, held: !!state.held })
      .with({ hit: { action: "flow" } }, () => ctl.release())
      .with({ held: true, hit: { spring: P.string } }, ({ hit: h }) => (h.spring === state.held ? ctl.drop() : ctl.touchSpring(h.spring ?? "")))
      .with({ held: true, hit: { tile: P.nonNullable } }, ({ hit: h }) => h.tile && ctl.place(h.tile))
      .with({ held: true }, () => ctl.drop())
      .with({ hit: { spring: P.string } }, ({ hit: h }) => ctl.touchSpring(h.spring ?? ""))
      .otherwise(() => undefined);

  const onUp = (hit: Hit) => {
    const tile = tileOf(hit);
    const from = state.pressAt;
    state.pressAt = null;
    if (state.held && from && tile && !sameTile(tile, from)) ctl.place(tile);
  };

  const onPointer = (p: StagePointer) => {
    if (state.done) return;
    state.keyboard = false;
    const hit = hitAt(p);
    if (p.kind === "move") return ctl.hoverAt(tileOf(hit));
    if (state.busy) return;
    if (p.kind === "down") onDown(hit);
    else onUp(hit);
  };

  const onKey = (key: string) => {
    if (state.done) return false;
    const arrow = ARROWS[key];
    const digit = Number(key);
    return match(key)
      .with("Enter", () => {
        ctl.release();
        return true;
      })
      .with("Escape", () => {
        ctl.drop();
        return true;
      })
      .with(" ", () => {
        state.keyboard = true;
        const spring = state.springs.find((s) => sameTile(s.at, state.cursor));
        if (!state.busy && state.held) ctl.place(state.cursor);
        else if (spring) ctl.touchSpring(spring.id);
        return true;
      })
      .when(() => !!arrow, () => {
        state.keyboard = true;
        state.cursor = moveCursor(spec, state.cursor, arrow[0], arrow[1]);
        ctl.hoverAt(state.cursor);
        return true;
      })
      .when(() => includes([1, 2, 3, 4, 5, 6, 7, 8, 9], digit) && digit <= spec.sources.length, () => {
        state.keyboard = true;
        ctl.touchSpring(spec.sources[digit - 1].id);
        return true;
      })
      .otherwise(() => false);
  };

  return { onPointer, onKey };
}
