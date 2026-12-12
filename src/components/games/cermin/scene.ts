import * as THREE from "three";
import { map, some } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { CROWN_Y, makeCabinet, type CabinetView } from "./cabinet";
import { createCords } from "./cords";
import { ITEM_TOP, SPOT_TOP, makeItem, makeLamp, makeSpot, makeStone } from "./fixtures";
import { buildHall } from "./hall";
import { itemById, sameTile } from "./rules";
import type { Labels, Spec, Tile } from "./types";

/** Builds the whole diorama of one level and returns the handles the session animates. */

const INKS = (p: GamePalette) => [p.nila, p.soga, p.gold, p.sage, p.clay, p.inkSoft];

/** Height a cabinet stands at on tile `at` (pedestals lift it a little). */
export const standY = (spec: Spec, at: Tile) => (some(spec.spots ?? [], (s) => sameTile(s, at)) ? SPOT_TOP : 0);

export function buildScene(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette, ui = 1) {
  const hall = buildHall(spec, labels, palette);
  root.add(hall.group);
  const inks = INKS(palette);
  const colors = new Map(map(spec.cabinets, (c, i) => [c.id, inks[i % inks.length]] as const));
  const colorOf = (id: string) => colors.get(id) ?? palette.ink;

  const spots = map(spec.spots ?? [], (at, i) => {
    const spot = makeSpot(i, palette);
    spot.group.position.set(at[0], 0, at[1]);
    root.add(spot.group);
    return spot;
  });

  const cabinets = new Map(
    map(spec.cabinets, (c): [string, CabinetView] => {
      const view = makeCabinet(c, colorOf(c.id), palette, ui);
      view.group.position.set(c.at[0], standY(spec, c.at), c.at[1]);
      view.group.userData.home = view.group.position.clone();
      root.add(view.group);
      return [c.id, view];
    })
  );

  const items = new Map(
    map(spec.items, (it) => {
      const view = makeItem(it, palette, ui);
      root.add(view.group);
      return [it.id, view] as const;
    })
  );

  const lamp = makeLamp(labels.checkSign, spec.checks, palette, ui);
  lamp.group.position.set(spec.lamp[0], 0, spec.lamp[1]);
  const stone = makeStone(labels.stoneSign, palette, ui);
  stone.group.position.set(spec.stone[0], 0, spec.stone[1]);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  root.add(lamp.group, stone.group, hover);

  /** Where a cord attaches: the crown of a cabinet (where it is headed) or the top of a fruit. */
  const anchorOf = (id: string) => {
    const home = cabinets.get(id)?.group.userData.home as THREE.Vector3 | undefined;
    const item = itemById(spec, id);
    return home ? home.clone().setY(home.y + CROWN_Y) : new THREE.Vector3(item?.at[0] ?? 0, ITEM_TOP, item?.at[1] ?? 0);
  };
  const cords = createCords(root, spec, colorOf, anchorOf);

  const tick = (elapsed: number) => {
    hall.tick(elapsed);
    lamp.tick(elapsed);
    [...cabinets.values()].forEach((c, i) => c.tick(elapsed, i));
    [...items.values()].forEach((it, i) => (it.token.position.y = 0.05 + Math.max(0, Math.sin(elapsed * 2 + i * 1.3)) * 0.04));
  };

  return { cabinets, items, spots, lamp, stone, hover, cords, colorOf, tick };
}

export type SceneHandles = ReturnType<typeof buildScene>;
