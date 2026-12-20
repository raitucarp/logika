import * as THREE from "three";
import { map, range } from "lodash-es";
import { pickable } from "../engine";
import type { GamePalette } from "../engine";
import { edgesOf, GHOST, PAN } from "./layout";
import { keyOf } from "./order";
import { BRINE_Y } from "./pans";
import { type Plan } from "./plan-types";
import { label } from "./sprites";
import type { Labels, Pan } from "./types";

/** The clay gap between two neighbouring pans. */
export const PITCH_GAP = 1 - PAN;

/** The strip of faded pans past the right and bottom edges, and the "…" signs. */
export function buildGhosts(plan: Plan, labels: Labels, palette: GamePalette) {
  const { water, inkSoft } = palette;
  const { frame, axisSize } = plan;
  const edges = edgesOf(frame);
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color: water, transparent: true, opacity: 0.3, depthWrite: false });
  const ghost = (pan: Pan, width: number, depth: number, x: number, z: number) => {
    const mesh = pickable(new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material), { pan: keyOf(pan) });
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, BRINE_Y, z);
    return mesh;
  };
  const gridX = edges.right + (PITCH_GAP + GHOST) / 2;
  const gridZ = edges.bottom + (PITCH_GAP + GHOST) / 2;
  const createRightGhost = (row: number) => ghost([row, frame.columns], GHOST, PAN, gridX, frame.z(row));
  const right = map(range(frame.rows), createRightGhost);
  const createBottomGhost = (index: number) => ghost([frame.rows, index], PAN, GHOST, frame.x(index), gridZ);
  const below = map(range(frame.columns), createBottomGhost);
  const corner = ghost([frame.rows, frame.columns], GHOST, GHOST, gridX, gridZ);
  const dot = (text: string, x: number, z: number) => {
    const sprite = label(text, { color: inkSoft, size: axisSize * 1.2 });
    sprite.position.set(x, 0.12, z);
    return sprite;
  };
  const dots = [
    dot(labels.dots, gridX, (edges.top + edges.bottom) / 2 - PITCH_GAP),
    dot(labels.dots, (edges.left + edges.right) / 2 + PITCH_GAP, gridZ),
    dot(labels.dotsCorner, gridX, gridZ),
  ];
  group.add(...right, ...below, corner, ...dots);
  /** Where a faded pan lies (site frame), for walks and floating numbers. */
  const at = ([row, column]: Pan) =>
    new THREE.Vector3(column >= frame.columns ? gridX : frame.x(column), 0, row >= frame.rows ? gridZ : frame.z(row));
  return { group, at };
}
