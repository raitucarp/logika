import * as THREE from "three";
import { map, some } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { CROWN_Y, makeCabinet, type CabinetView } from "./cabinet";
import { createCords, type NameSpot } from "./cords";
import { ITEM_TOP, SPOT_TOP, makeItem, makeLamp, makeSpot, makeStone } from "./fixtures";
import { buildHall } from "./hall";
import { itemById, sameTile } from "./rules";
import type { Labels, Spec, Tile } from "./types";

/** Builds the whole diorama of one level and returns the handles the session animates. */

const INKS = (p: GamePalette) => [p.nila, p.soga, p.gold, p.sage, p.clay, p.inkSoft];

/** Height a cabinet stands at on tile `at` (pedestals lift it a little). */
export const standY = (spec: Spec, at: Tile) => (some(spec.spots ?? [], (s) => sameTile(s, at)) ? SPOT_TOP : 0);

export function buildScene(root: THREE.Group, spec: Spec, labels: Labels, palette: GamePalette) {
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
      const view = makeCabinet(c, colorOf(c.id), palette);
      view.group.position.set(c.at[0], standY(spec, c.at), c.at[1]);
      view.group.userData.home = view.group.position.clone();
      root.add(view.group);
      return [c.id, view];
    })
  );

  const items = new Map(
    map(spec.items, (it) => {
      const view = makeItem(it, palette);
      root.add(view.group);
      return [it.id, view] as const;
    })
  );

  const lamp = makeLamp(labels.checkSign, spec.checks, palette);
  lamp.group.position.set(spec.lamp[0], 0, spec.lamp[1]);
  const stone = makeStone(labels.stoneSign, palette);
  stone.group.position.set(spec.stone[0], 0, spec.stone[1]);
  const hover = makeMarker(palette.ink, 0.5);
  hover.visible = false;
  root.add(lamp.group, stone.group, hover);

  /**
   * Where a cord attaches: the crown of a cabinet (where it is headed; its
   * badge is drawn over it) or the top of a fruit, above its name tag when
   * that shows above it, so no cord runs up through the name.
   */
  const anchorOf = (id: string) => {
    const home = cabinets.get(id)?.group.userData.home as THREE.Vector3 | undefined;
    const item = itemById(spec, id);
    const tag = items.get(id)?.tag.sprite;
    const tagTop = tag ? tag.position.y + (tag.scale.y * Math.sqrt(6)) / 4 + 0.03 : 0;
    return home ? home.clone().setY(home.y + CROWN_Y) : new THREE.Vector3(item?.at[0] ?? 0, Math.max(ITEM_TOP, tagTop), item?.at[1] ?? 0);
  };

  /** Every name in the hall (badges where their cabinets stand, fruit tags, lamp and stone signs), for the cords to swerve round. */
  const namesOf = (): NameSpot[] => [
    ...map([...cabinets], ([id, c]) => {
      const home = (c.group.userData.home as THREE.Vector3).clone();
      return { id, at: home.add(c.plaque.badge.position), size: c.plaque.badge.scale, shown: c.plaque.badge.visible };
    }),
    ...map([...items], ([id, it]) => ({ id, at: it.group.position.clone().add(it.tag.sprite.position), size: it.tag.sprite.scale, shown: it.group.visible })),
    ...map([lamp, stone], (t) => ({ id: "", at: t.group.position.clone().add(t.tag.sprite.position), size: t.tag.sprite.scale, shown: true })),
  ];
  const cords = createCords(root, spec, colorOf, anchorOf, namesOf);

  const tick = (elapsed: number) => {
    hall.tick(elapsed);
    lamp.tick(elapsed);
    [...cabinets.values()].forEach((c, i) => c.tick(elapsed, i));
    [...items.values()].forEach((it, i) => (it.token.position.y = 0.05 + Math.max(0, Math.sin(elapsed * 2 + i * 1.3)) * 0.04));
  };

  return { hall, cabinets, items, spots, lamp, stone, hover, cords, colorOf, anchorOf, tick };
}

export type SceneHandles = ReturnType<typeof buildScene>;
