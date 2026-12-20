import * as THREE from "three";
import { map, reduce, sortBy } from "lodash-es";
import { fitTag } from "./fixtures";
import { type Tag } from "./fixtures-lamp";
import { screenBox } from "./frame";
import { type SceneHandles } from "./scene";
import type { Specification, Tile, CabinetSpecification } from "./types";
import type { CabinetView } from "./cabinet";
import {
  clearLift,
  CORE,
  createItemCore,
  FLAT,
  FOOTPRINT,
  hits,
  Label,
  PAD,
  raised,
  readLabelBottom,
  Rectangle,
  rectangleAt,
  STEP,
  UP,
} from "./room-helpers";

interface CreateTagLabelInput {
  tag: Tag;
  group: THREE.Object3D;
}

interface PlaceRoomLabelInput {
  readonly taken: Rectangle[];
  readonly badges: Rectangle[];
}

interface PlacedTag {
  tag: Tag;
  group: THREE.Object3D;
}

interface RoomBadges {
  badges: Rectangle[];
}

export interface RoomSizeContext {
  hall: SceneHandles["hall"];
  tags: PlacedTag[];
  stand: ([x, z]: Tile) => THREE.Vector3;
  cabinets: Specification["cabinets"];
  cabs: CabinetView[];
  state: RoomBadges;
  items: Specification["items"];
}

/**
 * The hall's own words: fruit tags, lamp and stone signs and cabinet badges
 * set to one height (floor words as high on screen), then placed lowest on
 * screen first: above their thing, else (tags) just under it, else nudged up
 * until none covers another, a floor word or (if asked) a thing's heart.
 * Also the screen box of the playable things, with cabinets measured where
 * they may stand rather than as they animate.
 */
export const createRoomSize = ({ hall, tags, stand, cabinets, cabs, state, items }: RoomSizeContext) => {
  const floorRectangles = (textHeight: number) => {
    const createFloorRectangle = (text: THREE.Mesh<THREE.PlaneGeometry, THREE.Material | THREE.Material[]>) => {
      const { height } = text.geometry.parameters;
      text.scale.setScalar(textHeight > 0 ? textHeight / (height * FLAT) : 1);
      const box = screenBox([text]);
      return { x0: box.screenX0, x1: box.screenX1, y0: box.screenY0, y1: box.screenY1 };
    };
    return map(hall.texts, createFloorRectangle);
  };

  /** Sets every room label `h` high and spreads them (0: everything as built), keeping things' hearts `clear` if asked. */
  const size = (height: number, isClear = false) => {
    const floor = floorRectangles(height);
    const createTagLabel = ({ tag, group }: CreateTagLabelInput): Label => {
      fitTag(tag, height);
      const under = -(STEP * tag.foot + height + FOOTPRINT + PAD * height);
      return {
        rectangle: rectangleAt(group.position.clone().setY(tag.sprite.position.y), tag.sprite.scale),
        under,
        lift: (up) => fitTag(tag, height, up * UP),
      };
    };
    const tagLabels = map(tags, createTagLabel);
    const createBadgeLabel = ({ plaque }: CabinetView, index: number): Label => {
      plaque.setBadge(height);
      const home = stand(cabinets[index].at);
      const rectangle = rectangleAt(home.setY(home.y + plaque.badge.position.y), plaque.badge.scale);
      return { rectangle, isBadge: true, lift: (up) => plaque.setBadge(height, up * UP) };
    };
    const badgeLabels = map(cabs, createBadgeLabel);
    state.badges = [];
    if (height <= 0) return;
    const createCabinetCore = ({ at }: CabinetSpecification) =>
      rectangleAt(stand(at).setY(stand(at).y + 0.7), new THREE.Vector3(CORE, 3 * CORE, 1));
    // Where there is room, the heart of every cabinet and fruit stays clear, so a tap there reaches the thing itself.
    const cores = isClear ? [...map(cabinets, createCabinetCore), ...map(items, createItemCore)] : [];
    const placeRoomLabel = ({ taken, badges }: PlaceRoomLabelInput, label: Label) => {
      const { under, isBadge } = label;
      const free = (up: number) => {
        const blocksLabel = (rectangle: Rectangle) => hits(raised(label.rectangle, up), rectangle);
        return !taken.some(blocksLabel);
      };
      const currentRectangle = raised(
        label.rectangle,
        free(0) || under === undefined || !free(under) ? clearLift(label.rectangle, taken, PAD * height) : under
      );
      label.lift(currentRectangle.y0 - label.rectangle.y0);
      return { taken: [...taken, currentRectangle], badges: isBadge ? [...badges, currentRectangle] : badges };
    };
    const placed = reduce(sortBy([...tagLabels, ...badgeLabels], readLabelBottom), placeRoomLabel, {
      taken: [...floor, ...cores],
      badges: [],
    });
    state.badges = placed.badges;
  };

  return { size };
};
