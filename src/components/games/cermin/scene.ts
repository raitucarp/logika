import * as THREE from "three";
import { map, some } from "lodash-es";
import { makeMarker } from "../engine";
import type { GamePalette } from "../engine";
import { CROWN_Y, makeCabinet, type CabinetView } from "./cabinet";
import { createCords, type NameSpot } from "./cords";
import { ITEM_TOP, SPOT_TOP, makeItem, makeSpot, makeStone } from "./fixtures";
import { makeLamp } from "./fixtures-lamp";
import { buildHall } from "./hall";
import { itemById, sameTile } from "./hall-world";
import type { Labels, Specification, Tile, CabinetSpecification, ItemSpecification } from "./types";
import type { Tag } from "./fixtures-lamp";

interface DescribeItemNameInput {
  group: THREE.Group;
  token: THREE.Group;
  tag: Tag;
}

interface DescribeFixtureNameInput {
  group: THREE.Group;
  tag: Tag;
}

type Item = ReturnType<typeof makeItem>;

/** Builds the whole diorama of one level and returns the handles the session animates. */

const INKS = ({ nila, soga, gold, sage, clay, inkSoft }: GamePalette) => [nila, soga, gold, sage, clay, inkSoft];

/** Height a cabinet stands at on tile `at` (pedestals lift it a little). */
export const standY = ({ spots }: Specification, at: Tile) => {
  const isPedestalTile = (tile: Tile) => sameTile(tile, at);
  return some(spots ?? [], isPedestalTile) ? SPOT_TOP : 0;
};

const describeItemName = ([id, it]: [string, DescribeItemNameInput]) => ({
  id,
  at: it.group.position.clone().add(it.tag.sprite.position),
  size: it.tag.sprite.scale,
  isShown: it.group.visible,
});
const describeFixtureName = ({ group, tag }: DescribeFixtureNameInput) => ({
  id: "",
  at: group.position.clone().add(tag.sprite.position),
  size: tag.sprite.scale,
  isShown: true,
});

export function buildScene(root: THREE.Group, specification: Specification, labels: Labels, palette: GamePalette) {
  const { ink } = palette;
  const { checkSign, stoneSign } = labels;
  const hall = buildHall(specification, labels, palette);
  root.add(hall.group);
  const inks = INKS(palette);
  const createColorEntry = ({ id }: CabinetSpecification, index: number) => [id, inks[index % inks.length]] as const;
  const colors = new Map(map(specification.cabinets, createColorEntry));
  const colorOf = (id: string) => colors.get(id) ?? ink;
  const createSpot = (at: Tile, index: number) => {
    const spot = makeSpot(index, palette);
    spot.group.position.set(at[0], 0, at[1]);
    root.add(spot.group);
    return spot;
  };

  const spots = map(specification.spots ?? [], createSpot);
  const createCabinetEntry = (cabinet: CabinetSpecification): [string, CabinetView] => {
    const { id, at } = cabinet;
    const view = makeCabinet(cabinet, colorOf(id), palette);
    view.group.position.set(at[0], standY(specification, at), at[1]);
    view.group.userData.home = view.group.position.clone();
    root.add(view.group);
    return [id, view];
  };

  const cabinets = new Map(map(specification.cabinets, createCabinetEntry));
  const createItemEntry = (item: ItemSpecification) => {
    const view = makeItem(item, palette);
    root.add(view.group);
    return [item.id, view] as const;
  };

  const items = new Map(map(specification.items, createItemEntry));

  const lamp = makeLamp(checkSign, specification.checks, palette);
  lamp.group.position.set(specification.lamp[0], 0, specification.lamp[1]);
  const stone = makeStone(stoneSign, palette);
  stone.group.position.set(specification.stone[0], 0, specification.stone[1]);
  const hover = makeMarker(ink, 0.5);
  hover.visible = false;
  root.add(lamp.group, stone.group, hover);

  /**
   * Where a cord attaches: the crown of a cabinet (where it is headed; its
   * badge is drawn over it) or the top of a fruit, above its name tag when
   * that shows above it, so no cord runs up through the name.
   */
  const anchorOf = (id: string) => {
    const home: THREE.Vector3 | undefined = cabinets.get(id)?.group.userData.home;
    const item = itemById(specification, id);
    const tag = items.get(id)?.tag.sprite;
    const tagTop = tag ? tag.position.y + (tag.scale.y * Math.sqrt(6)) / 4 + 0.03 : 0;
    return home
      ? home.clone().setY(home.y + CROWN_Y)
      : new THREE.Vector3(item?.at[0] ?? 0, Math.max(ITEM_TOP, tagTop), item?.at[1] ?? 0);
  };

  /** Every name in the hall (badges where their cabinets stand, fruit tags, lamp and stone signs), for the cords to swerve round. */
  const namesOf = (): NameSpot[] => {
    const describeBadgeName = ([id, cabinet]: [string, CabinetView]) => {
      const home: THREE.Vector3 = cabinet.group.userData.home;
      return {
        id,
        at: home.clone().add(cabinet.plaque.badge.position),
        size: cabinet.plaque.badge.scale,
        isShown: cabinet.plaque.badge.visible,
      };
    };
    return [
      ...map([...cabinets], describeBadgeName),
      ...map([...items], describeItemName),
      ...map([lamp, stone], describeFixtureName),
    ];
  };
  const cords = createCords(root, specification, colorOf, anchorOf, namesOf);

  const tick = (elapsed: number) => {
    hall.tick(elapsed);
    lamp.tick(elapsed);
    const tickCabinet = ({ tick }: CabinetView, index: number) => tick(elapsed, index);
    [...cabinets.values()].forEach(tickCabinet);
    const setPositionY = ({ token }: Item, index: number) =>
      (token.position.y = 0.05 + Math.max(0, Math.sin(elapsed * 2 + index * 1.3)) * 0.04);
    [...items.values()].forEach(setPositionY);
  };

  return { hall, cabinets, items, spots, lamp, stone, hover, cords, colorOf, anchorOf, tick };
}

export type SceneHandles = ReturnType<typeof buildScene>;
