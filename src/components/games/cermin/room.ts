import * as THREE from "three";
import { flatMap, map, max, once, reduce, uniqBy } from "lodash-es";
import { CROWN_Y } from "./cabinet";
import { cordCurve } from "./cords";
import { type Tag } from "./fixtures-lamp";
import { screenBox, unionBox, type ScreenBox } from "./frame";
import { toScreen } from "./frame-points";
import { badgeY } from "./plaque";
import { standY, type SceneHandles } from "./scene";
import type { Specification, Tile, ItemSpecification } from "./types";
import { asBox, HALF, meshesUnder, readCabX, Rectangle } from "./room-helpers";
import { createRoomSize } from "./room-size";

interface ReadTagSpriteInput {
  tag: Tag;
}

export function createRoom(specification: Specification, scene: SceneHandles) {
  const { anchorOf, lamp, stone, hall } = scene;
  const { cabinets, spots, items } = specification;
  const cabs = [...scene.cabinets.values()];
  const stand = ([x, z]: Tile) => new THREE.Vector3(x, standY(specification, [x, z]), z);
  const readTileJoin = (tile: Tile) => tile.join(",");
  const homes = uniqBy([...map(cabinets, "at"), ...(spots ?? [])], readTileJoin);
  /** The highest point of every cord a cabinet might pull (fruit ends sit above their tags). */
  const peaks = () => {
    const setYTile = (tile: Tile) => stand(tile).setY(stand(tile).y + CROWN_Y);
    const readAnchor = ({ id }: ItemSpecification) => anchorOf(id);
    const anchors = [...map(homes, setYTile), ...map(items, readAnchor)];
    const listCordPeaks = (anchor: THREE.Vector3) => {
      const isAwayFromAnchor = (point: THREE.Vector3) => point.distanceTo(anchor) > 0.01;
      const toCordPeak = (point: THREE.Vector3) => toScreen(cordCurve(anchor, point).getPoint(0.5));
      return map(anchors.filter(isAwayFromAnchor), toCordPeak);
    };
    return flatMap(anchors.slice(0, homes.length), listCordPeaks);
  };
  const tags: { tag: Tag; group: THREE.Object3D }[] = [...scene.items.values(), lamp, stone];
  const measureStillBox = () => screenBox(flatMap([...map(tags, "group"), ...map(scene.spots, "group")], meshesUnder));
  /** Fruits, lamp, stone and pedestals never move: measure their meshes once. */
  const still = once(measureStillBox);
  const state: { badges: Rectangle[] } = { badges: [] };
  const { size } = createRoomSize({ hall, tags, stand, cabinets, cabs, state, items });

  /** Screen box of every place a cabinet may stand (pedestals included), with room for a badge above it there. */
  const homeBoxes = (): ScreenBox[] => {
    const width = max(map(cabs, readCabX)) ?? 0;
    const height = cabs[0]?.plaque.badge.scale.y ?? 0;
    const measureHomeBox = (tile: Tile) => {
      const point = stand(tile);
      const badge = toScreen(point.clone().setY(point.y + badgeY(height)));
      const listCornersAlongX = (offsetX: number) => {
        const listCornersAlongZ = (offsetZ: number) => {
          const toScreenCorner = (y: number) => toScreen(new THREE.Vector3(point.x + offsetX, y, point.z + offsetZ));
          return map([point.y, point.y + CROWN_Y], toScreenCorner);
        };
        return flatMap([-HALF, HALF], listCornersAlongZ);
      };
      return screenBox(
        [],
        [
          ...flatMap([-HALF, HALF], listCornersAlongX),
          { screenX: badge.screenX - width / 2, screenY: badge.screenY - height / 2 },
          { screenX: badge.screenX + width / 2, screenY: badge.screenY + height / 2 },
        ]
      );
    };
    return map(homes, measureHomeBox);
  };

  /** Screen box of the playable things and their labels. */
  const box = (): ScreenBox => {
    const readTagSprite = ({ tag }: ReadTagSpriteInput) => tag.sprite;
    const words = [...map(tags, readTagSprite), ...hall.texts];
    const moving = reduce([...homeBoxes(), still()], unionBox, screenBox(words, peaks()));
    const mergeBadgeBox = (badge: ScreenBox, rectangle: Rectangle) => unionBox(badge, asBox(rectangle));
    return reduce(state.badges, mergeBadgeBox, moving);
  };

  return { size, box, homeBoxes };
}
