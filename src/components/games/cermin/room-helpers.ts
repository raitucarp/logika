import * as THREE from "three";
import { flatMap } from "lodash-es";
import { type ScreenBox } from "./frame";
import { toScreen } from "./frame-points";
import type { ItemSpecification } from "./types";
import type { CabinetView } from "./cabinet";

/** On-screen height of a flat floor word per unit of its world height. */
export const FLAT = 1 / Math.sqrt(3);

/** World lift per unit of screen lift. */
export const UP = Math.sqrt(6) / 2;

/** Cabinet half footprint (crown and mirror ring). */
export const HALF = 0.62;

/** Screen rise per unit of world height. */
export const STEP = 2 / Math.sqrt(6);

/** Screen depth of a fruit mat, lamp base or stone slab below its centre. */
export const FOOTPRINT = 0.27;

/** Width of the patch (screen units) kept clear at the heart of each cabinet and fruit. */
export const CORE = 0.3;

/** Air between two labels, as a share of the text height. */
export const PAD = 0.12;

export type Rectangle = Record<"x0" | "x1" | "y0" | "y1", number>;

export interface Label {
  readonly rectangle: Rectangle;
  readonly isBadge?: boolean;
  /** Screen shift to the slot just under the thing (tags only). */
  readonly under?: number;
  /** Raises the label by `up` screen units. */
  readonly lift: (up: number) => void;
}

export const rectangleAt = (point: THREE.Vector3, otherPoint: THREE.Vector3): Rectangle => {
  const anotherPoint = toScreen(point);
  return {
    x0: anotherPoint.screenX - otherPoint.x / 2,
    x1: anotherPoint.screenX + otherPoint.x / 2,
    y0: anotherPoint.screenY - otherPoint.y / 2,
    y1: anotherPoint.screenY + otherPoint.y / 2,
  };
};

export const hits = ({ x0, x1, y0, y1 }: Rectangle, otherRectangle: Rectangle) =>
  x0 < otherRectangle.x1 && otherRectangle.x0 < x1 && y0 < otherRectangle.y1 && otherRectangle.y0 < y1;

export const raised = (rectangle: Rectangle, up: number): Rectangle => ({
  ...rectangle,
  y0: rectangle.y0 + up,
  y1: rectangle.y1 + up,
});

export const meshesUnder = (node: THREE.Object3D): THREE.Object3D[] => [
  ...(node instanceof THREE.Mesh ? [node] : []),
  ...flatMap(node.children, meshesUnder),
];

export const asBox = ({ x0, x1, y0, y1 }: Rectangle): ScreenBox => ({
  screenX0: x0,
  screenX1: x1,
  screenY0: y0,
  screenY1: y1,
});

/** Screen lift that clears `r` of every rect in `taken`, stepping just above each one it still covers. */
export const clearLift = (rectangle: Rectangle, taken: Rectangle[], pad: number, up = 0, tries = 16): number => {
  const blocksRaisedLabel = (candidateRectangle: Rectangle) => hits(raised(rectangle, up), candidateRectangle);
  const hit = taken.find(blocksRaisedLabel);
  return !hit || tries === 0 ? up : clearLift(rectangle, taken, pad, hit.y1 + pad - rectangle.y0, tries - 1);
};

export const createItemCore = ({ at: [x, z] }: ItemSpecification) =>
  rectangleAt(new THREE.Vector3(x, 0.2, z), new THREE.Vector3(CORE, CORE, 1));

export const readLabelBottom = ({ rectangle }: Label) => rectangle.y0;

export const readCabX = ({ plaque }: CabinetView) => plaque.badge.scale.x;
