import { screenBox, type ScreenBox } from "./frame";
import { spriteRectangle } from "./frame-points";
import type * as THREE from "three";
import type { CabinetView } from "./cabinet";

interface MeasureGroupBoxInput {
  group: THREE.Group;
}

export const hits = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, otherBox: ScreenBox) =>
  screenX0 < otherBox.screenX1 &&
  otherBox.screenX0 < screenX1 &&
  screenY0 < otherBox.screenY1 &&
  otherBox.screenY0 < screenY1;

export const grow = ({ screenX0, screenX1, screenY0, screenY1 }: ScreenBox, margin: number): ScreenBox => ({
  screenX0: screenX0 - margin,
  screenX1: screenX1 + margin,
  screenY0: screenY0 - margin,
  screenY1: screenY1 + margin,
});

export const measureGroupBox = ({ group }: MeasureGroupBoxInput) => screenBox([group]);

export const measureTreeBox = (tree: THREE.Group) => screenBox([tree]);

export const measureTextBox = (text: THREE.Mesh<THREE.PlaneGeometry, THREE.Material | THREE.Material[]>) =>
  screenBox([text]);

export const measureBadgeBox = ({ plaque }: CabinetView) => {
  const [firstPoint, secondPoint] = spriteRectangle(plaque.badge);
  return {
    screenX0: firstPoint.screenX,
    screenX1: secondPoint.screenX,
    screenY0: firstPoint.screenY,
    screenY1: secondPoint.screenY,
  };
};
