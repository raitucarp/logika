import * as THREE from "three";
import { forEach } from "lodash-es";
import { EASE, makeFigure, pickable } from "../engine";
import type { GamePalette, Tweener } from "../engine";
import { dropObject, hitVolume, sign, SIZE, otherText } from "./sprites";

/**
 * The villagers: a small figure with a name tag per villager (or per copy of
 * a villager, when a proposed grouping lists someone twice). `sync` walks
 * every figure to its spot: in the gate queue or in the yard of its house.
 * Newcomers grow in at the gate; figures no longer listed shrink away.
 */

export interface Placement {
  readonly key: string;
  readonly id: string;
  readonly position: THREE.Vector3;
  /** Height of the name tag above the villager's feet. */
  readonly lift: number;
}

interface FigureView {
  readonly group: THREE.Group;
  readonly inner: THREE.Group;
  readonly tag: THREE.Sprite;
  readonly target: THREE.Vector3;
}

const SCALE = 0.62;
export const HEAD_Y = 0.78;

const readKey = ({ key }: Placement) => key;
const readGroup = ({ group }: FigureView) => group;

export function createFigures(
  root: THREE.Group,
  palette: GamePalette,
  tween: Tweener,
  ui: number,
  gate: THREE.Vector3,
  order: string[]
) {
  const { wait, to } = tween;
  const { soga, nila, gold, sage, clay, inkSoft, paperDeep, ink, paper } = palette;
  const views = new Map<string, FigureView>();
  const inks = [soga, nila, gold, sage, clay, inkSoft];
  const hats = [gold, paperDeep, soga, clay, nila, sage];
  const state = { selected: "", isFirst: true };

  const make = (placement: Placement, index: number) => {
    const { id, lift, position } = placement;
    const otherIndex = Math.max(0, order.indexOf(id));
    const body = inks[otherIndex % inks.length];
    const group = pickable(new THREE.Group(), { figure: placement.key });
    const inner = new THREE.Group();
    const figure = makeFigure(body, hats[(otherIndex + 2) % hats.length]);
    figure.scale.setScalar(SCALE);
    const tag = sign(id, { color: ink, background: paper, border: body, size: otherText(SIZE.name, ui) });
    tag.position.y = lift;
    inner.add(figure, tag);
    group.add(inner, hitVolume(0.25, 1.2));
    group.position.copy(state.isFirst ? position : gate);
    group.scale.setScalar(0.01);
    root.add(group);
    const growFigure = () => to(group.scale, { x: 1, y: 1, z: 1 }, 0.35, EASE.outBack);
    void wait(state.isFirst ? index * 0.04 : 0).then(growFigure);
    const view = { group, inner, tag, target: group.position.clone() };
    views.set(placement.key, view);
    return view;
  };

  const walk = ({ tag, target, group }: FigureView, { lift, position }: Placement) => {
    if (Math.abs(tag.position.y - lift) > 0.01) void to(tag.position, { y: lift }, 0.5, EASE.inOutCubic);
    if (target.distanceTo(position) < 0.01) return;
    target.copy(position);
    void to(group.position, { x: position.x, z: position.z }, 0.5, EASE.inOutCubic);
  };

  const leave = (key: string, { group }: FigureView) => {
    views.delete(key);
    const dropObjectForLeave = () => dropObject(group);
    void to(group.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.25, EASE.inOutCubic).then(dropObjectForLeave);
  };

  const synchronize = (list: Placement[]) => {
    const keys = new Set(list.map(readKey));
    const removeStaleFigure = ([key, view]: [string, FigureView]) => (keys.has(key) ? undefined : leave(key, view));
    forEach([...views.entries()], removeStaleFigure);
    const walkPlacement = (placement: Placement, index: number) =>
      walk(views.get(placement.key) ?? make(placement, index), placement);
    forEach(list, walkPlacement);
    state.isFirst = false;
  };

  const tick = (elapsed: number) => {
    const animateFigure = ({ inner, target }: FigureView, key: string) => {
      const isPicked = key === state.selected;
      inner.position.y = isPicked ? Math.abs(Math.sin(elapsed * 6)) * 0.1 : 0;
      inner.rotation.y = Math.sin(elapsed * 1.3 + target.x) * 0.12;
    };
    return views.forEach(animateFigure);
  };

  return {
    synchronize,
    tick,
    select: (key: string | null) => (state.selected = key ?? ""),
    positionOf: (key: string) => views.get(key)?.target.clone() ?? null,
    groups: () => [...views.values()].map(readGroup),
  };
}

export type Figures = ReturnType<typeof createFigures>;
