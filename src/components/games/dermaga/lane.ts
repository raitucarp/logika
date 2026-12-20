import * as THREE from "three";
import { CRATE_Y } from "./layout";
import { SCREEN_RISE, PLAN, laneX } from "./plan";

/** Where the belt runs (root-local): a belt position (tiles from the boat) maps to local x at z = 0. */
export const LANE = {
  at: laneX,
  z: 0,
  boat: new THREE.Vector3(PLAN.boat.x, PLAN.boat.y, PLAN.boat.z),
  /** Height of a crate's label above the crate. */
  tagY: PLAN.tag / SCREEN_RISE - CRATE_Y,
};

/** Scenery and labels that the layout moves or resizes. */
export interface Scene {
  readonly pier: THREE.Object3D;
  readonly shore: THREE.Object3D;
  readonly boatSign: THREE.Sprite;
  readonly board: THREE.Object3D;
}
