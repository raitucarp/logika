import * as THREE from "three";
import { map, max, min } from "lodash-es";
import type { HarbourView } from "./harbour-parts";
import { toScreen, type ScreenBox } from "./frame";
import { LOOP_RADIUS, TEXT } from "./layout";

/** A season sign to place: its lane's key and where on screen the lane passes at each of `ALONG`. */
export interface SeasonSign {
  readonly key: string;
  readonly at: { readonly screenX: number; readonly screenY: number }[];
}

/** Where a season sign hangs: how far along its lane, how far up (screen units), and the room it takes. */
export interface SignSpot {
  readonly key: string;
  readonly progress: number;
  readonly lift: number;
  readonly box: ScreenBox;
  readonly cost: number;
}

/** Screen box of an island body (sand ring up to the roof). */
export const islandBox = ({ group }: HarbourView): ScreenBox => {
  const point = toScreen(group.position);
  return {
    screenX0: point.screenX - 0.52,
    screenX1: point.screenX + 0.52,
    screenY0: point.screenY - 0.36,
    screenY1: point.screenY + 0.62,
  };
};

/** Screen box of a sign at full size (also while the islands still rise at the start). */
export const signBox = ({ group }: HarbourView, { position, scale }: THREE.Sprite): ScreenBox => {
  const point = toScreen(group.position.clone().add(position));
  return {
    screenX0: point.screenX - scale.x / 2,
    screenX1: point.screenX + scale.x / 2,
    screenY0: point.screenY - scale.y / 2,
    screenY1: point.screenY + scale.y / 2,
  };
};

export const signsOf = ({ signs, flags }: HarbourView, hasFlags: boolean) =>
  hasFlags ? [...signs(), ...flags] : signs();

export const unionBox = (boxes: ScreenBox[]): ScreenBox => ({
  screenX0: min(map(boxes, "screenX0")) ?? -5,
  screenX1: max(map(boxes, "screenX1")) ?? 5,
  screenY0: min(map(boxes, "screenY0")) ?? -3,
  screenY1: max(map(boxes, "screenY1")) ?? 3,
});

/**
 * Screen box a harbour may ever cover: its island, the circuit round it,
 * its signs (with the V flags when the level shows them) and room for the
 * hover sign over them (not on tall, touch-sized screens).
 */
export const harbourBox = (harbourView: HarbourView, ui: number, hasFlags: boolean, isHovered: boolean): ScreenBox => {
  const point = toScreen(harbourView.group.position);
  const measureSignBox = (sprite: THREE.Sprite) => signBox(harbourView, sprite);
  const signs = unionBox(map(signsOf(harbourView, hasFlags), measureSignBox));
  const top = Math.max(signs.screenY1, point.screenY + 0.62);
  const room = {
    screenX0: point.screenX - ui,
    screenX1: point.screenX + ui,
    screenY0: top,
    screenY1: top + (isHovered ? TEXT.hover + 0.06 : 0) * ui,
  };
  const loop = {
    screenX0: point.screenX - LOOP_RADIUS,
    screenX1: point.screenX + LOOP_RADIUS,
    screenY0: point.screenY - LOOP_RADIUS / Math.sqrt(3),
    screenY1: point.screenY + LOOP_RADIUS / Math.sqrt(3),
  };
  return unionBox([islandBox(harbourView), signs, room, loop]);
};

export const overlap = ({ screenX1, screenX0, screenY1, screenY0 }: ScreenBox, otherBox: ScreenBox) =>
  Math.max(0, Math.min(screenX1, otherBox.screenX1) - Math.max(screenX0, otherBox.screenX0)) *
  Math.max(0, Math.min(screenY1, otherBox.screenY1) - Math.max(screenY0, otherBox.screenY0));
