import * as THREE from "three";
import { forEach } from "lodash-es";
import { EASE, makeFigure, pickable } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { dropObject, hitVolume, sign, SIZE, txt } from "./sprites";

/**
 * The villagers: a small figure with a name tag per villager (or per copy of
 * a villager, when a proposed grouping lists someone twice). `sync` walks
 * every figure to its spot: in the gate queue or in the yard of its house.
 * Newcomers grow in at the gate; figures no longer listed shrink away.
 */

export interface Placement {
  key: string;
  id: string;
  pos: THREE.Vector3;
  /** Height of the name tag above the villager's feet. */
  lift: number;
}

interface FigureView {
  group: THREE.Group;
  inner: THREE.Group;
  tag: THREE.Sprite;
  target: THREE.Vector3;
}

const SCALE = 0.62;
export const HEAD_Y = 0.78;

export function createFigures(root: THREE.Group, palette: GamePalette, tween: Tweener, ui: number, gate: THREE.Vector3, order: string[]) {
  const views = new Map<string, FigureView>();
  const inks = [palette.soga, palette.nila, palette.gold, palette.sage, palette.clay, palette.inkSoft];
  const hats = [palette.gold, palette.paperDeep, palette.soga, palette.clay, palette.nila, palette.sage];
  const state = { selected: "", first: true };

  const make = (p: Placement, i: number) => {
    const ix = Math.max(0, order.indexOf(p.id));
    const body = inks[ix % inks.length];
    const group = pickable(new THREE.Group(), { fig: p.key });
    const inner = new THREE.Group();
    const figure = makeFigure(body, hats[(ix + 2) % hats.length]);
    figure.scale.setScalar(SCALE);
    const tag = sign(p.id, { color: palette.ink, background: palette.paper, border: body, size: txt(SIZE.name, ui) });
    tag.position.y = p.lift;
    inner.add(figure, tag);
    group.add(inner, hitVolume(0.25, 1.2));
    group.position.copy(state.first ? p.pos : gate);
    group.scale.setScalar(0.01);
    root.add(group);
    void tween.wait(state.first ? i * 0.04 : 0).then(() => tween.to(group.scale, { x: 1, y: 1, z: 1 }, 0.35, EASE.outBack));
    const view = { group, inner, tag, target: group.position.clone() };
    views.set(p.key, view);
    return view;
  };

  const walk = (v: FigureView, p: Placement) => {
    if (Math.abs(v.tag.position.y - p.lift) > 0.01) void tween.to(v.tag.position, { y: p.lift }, 0.5, EASE.inOutCubic);
    if (v.target.distanceTo(p.pos) < 0.01) return;
    v.target.copy(p.pos);
    void tween.to(v.group.position, { x: p.pos.x, z: p.pos.z }, 0.5, EASE.inOutCubic);
  };

  const leave = (key: string, v: FigureView) => {
    views.delete(key);
    void tween.to(v.group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, EASE.inOutCubic).then(() => dropObject(v.group));
  };

  const sync = (list: Placement[]) => {
    const keys = new Set(list.map((p) => p.key));
    forEach([...views.entries()], ([key, v]) => (keys.has(key) ? undefined : leave(key, v)));
    forEach(list, (p, i) => walk(views.get(p.key) ?? make(p, i), p));
    state.first = false;
  };

  const tick = (elapsed: number) =>
    views.forEach((v, key) => {
      const picked = key === state.selected;
      v.inner.position.y = picked ? Math.abs(Math.sin(elapsed * 6)) * 0.1 : 0;
      v.inner.rotation.y = Math.sin(elapsed * 1.3 + v.target.x) * 0.12;
    });

  return {
    sync,
    tick,
    select: (key: string | null) => (state.selected = key ?? ""),
    positionOf: (key: string) => views.get(key)?.target.clone() ?? null,
    groups: () => [...views.values()].map((v) => v.group),
  };
}

export type Figures = ReturnType<typeof createFigures>;
