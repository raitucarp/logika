import type * as THREE from "three";
import type { IsometricStage } from "../engine";
import type { Coordinate } from "./types";

/** What the pointer points at: a picked label or bag slot (if any) and the floor tile it stands for. */
export interface PointerAim {
  readonly hit: THREE.Object3D | null;
  readonly tile: Coordinate | null;
}

export type UsefulTileTest = (tile: Coordinate) => boolean;

export interface AimRequest {
  readonly stage: IsometricStage;
  readonly labels: THREE.Object3D[];
  readonly clientX: number;
  readonly clientY: number;
  /** Whether a tap on this floor tile does something: a route to it, or the pilgrim standing on it. */
  readonly isUsefulTile: UsefulTileTest;
}

type PickFunction = IsometricStage["pick"];

const aimWith = (pickWith: PickFunction, { stage, labels, clientX, clientY }: AimRequest): PointerAim => {
  // A label sends the click to its own tile, not to the floor behind it.
  const hit = pickWith(clientX, clientY, labels) ?? pickWith(clientX, clientY);
  const tile: Coordinate | null = hit?.userData.tile ?? stage.pickTile(clientX, clientY);
  return { hit, tile };
};

/**
 * The label, bag slot or floor tile under the pointer. Floor tiles are read
 * from the ground and touch their neighbours, so the exact spot comes first;
 * only when it is neither a target nor a tile worth a tap does a finger take
 * the nearest label or bag slot within the touch floor.
 */
export function aimAt(request: AimRequest): PointerAim {
  const exactAim = aimWith(request.stage.pickExact, request);
  const { hit, tile } = exactAim;
  if (hit || (tile && request.isUsefulTile(tile))) return exactAim;
  const nearAim = aimWith(request.stage.pick, request);
  return nearAim.hit ? nearAim : exactAim;
}
