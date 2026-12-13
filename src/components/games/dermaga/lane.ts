import * as THREE from "three";
import { BOAT, CRATE_Y, LANE_Z } from "./layout";
import { E, TALL, insideX, tallLaneX } from "./tall";

/** Where the belt runs on the current screen shape (root-local). */
export interface Lane {
  /** Local x of a belt position (tiles from the boat). */
  at: (x: number) => number;
  z: number;
  boat: THREE.Vector3;
  /** Height of a crate's label above the crate. */
  tagY: number;
  /** Keeps a crate's label of the given width inside the frame. */
  tagX: (x: number, width: number) => number;
}

/** Scenery and labels that the portrait layout moves, hides or shows. */
export interface Scene {
  pier: THREE.Object3D;
  shore: THREE.Object3D;
  extras: THREE.Object3D;
  gulls: THREE.Object3D;
  boatSign: THREE.Sprite;
  board: THREE.Object3D;
}

export const LAND_LANE: Lane = {
  at: (x) => x,
  z: LANE_Z,
  boat: new THREE.Vector3(BOAT.x, BOAT.y, BOAT.z),
  tagY: 1.45,
  tagX: (x) => x,
};

export const TALL_LANE: Lane = {
  at: tallLaneX,
  z: 0,
  boat: new THREE.Vector3(TALL.boat.x, TALL.boat.y, TALL.boat.z),
  tagY: TALL.tag / E - CRATE_Y,
  tagX: insideX,
};
