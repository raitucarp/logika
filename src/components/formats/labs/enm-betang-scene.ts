import * as THREE from "three";
import { filter, forEach, map, range } from "lodash-es";
import { BADGE_Y, GAP, RUN_Z, TAG_Y, WALL_Z, addLonghouse, addRiverside, addStair, makeDoor, makePerson } from "./enm-betang-props";
import { TAG_ASPECT, addMistCurtains, makeTag } from "./enm-betang-tags";
import { arrivalsOf, runLength, timelineOf, type BetangLeg, type BetangRun } from "./enm-betang-path";

/** Doors drawn past each end of the visible stretch, fading into the mist: the row has no last door. */
const MIST_DOORS = 12;

export interface DoorRig {
  readonly x: number;
  readonly leafMat: THREE.MeshStandardMaterial;
  readonly lampMat: THREE.MeshStandardMaterial;
  /** The number plaque on the door (grows a little under the pointer). */
  readonly plaque: THREE.Sprite;
  readonly hit: THREE.Mesh;
  /** Turn badge above the door, shown once Tingang has knocked (null if this run never reaches it). */
  readonly badge: THREE.Sprite | null;
}

export interface BetangRig {
  readonly doors: DoorRig[];
  readonly runner: THREE.Group;
  readonly legs: THREE.Group[];
  readonly timeline: BetangLeg[];
  readonly arrivals: Record<string, number>;
  readonly length: number;
  lastRun: number;
  startAt: number;
  /** Re-sizes the mist curtains at the frame edges to the camera's current aspect. */
  readonly sizeMist: (camera: THREE.PerspectiveCamera) => void;
}

export const FOG = 0xd9ddd0;
const FOG_CSS = "#d9ddd0";
/** Heights of a door's number plaque and of its turn badge (scene units); see `enm-betang-camera` for the px they make. */
export const PLAQUE_H = 0.2;
export const BADGE_H = 0.28;

/**
 * Builds the riverside, the mist curtains at the frame edges, the longhouse with every door from dMin − 12 to dMax + 12 (only dMin…dMax can be
 * picked and carry numbers), the staircase at door 0, Tambi Ruhui seated at its head, and Tingang ready to run.
 * `badges` holds the text of each door's turn badge for this run.
 */
export function buildBetangScene(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  root: THREE.Group,
  dMin: number,
  dMax: number,
  run: BetangRun,
  badges: Record<string, string>
): BetangRig {
  addRiverside(scene, root, FOG);
  const sizeMist = addMistCurtains(scene, camera, FOG_CSS);
  const house = new THREE.Group();
  root.add(house);
  addLonghouse(house, dMin - MIST_DOORS, dMax + MIST_DOORS);
  addStair(house);

  const misty = filter(range(dMin - MIST_DOORS, dMax + MIST_DOORS + 1), (x) => x < dMin || x > dMax);
  forEach(misty, (x) => house.add(makeDoor(x).group));

  const doors = map(range(dMin, dMax + 1), (x): DoorRig => {
    const door = makeDoor(x);
    house.add(door.group);
    const plaque = makeTag(x < 0 ? `−${-x}` : String(x), x === 0 ? "#6e2a1e" : "#2e2018", "#fdf3dc");
    plaque.scale.set(PLAQUE_H * TAG_ASPECT, PLAQUE_H, 1);
    plaque.position.set(x * GAP, TAG_Y, WALL_Z + 0.09);
    house.add(plaque);
    const text = badges[String(x)];
    const badge = text ? makeTag(text, "#b7791f") : null;
    if (badge) {
      badge.scale.set(0.001, 0.001, 1);
      badge.position.set(x * GAP, BADGE_Y, WALL_Z + 0.12);
      house.add(badge);
    }
    return { x, leafMat: door.leafMat, lampMat: door.lampMat, plaque, hit: door.hit, badge };
  });

  const elder = makePerson(0x7a2e3a, 0xd8d4cc, true);
  elder.group.position.set(-0.22, elder.group.position.y + 0.12, 0.58);
  elder.group.rotation.y = 0.5;
  house.add(elder.group);

  const tingang = makePerson(0x2f6f8f, 0x1b1b1b);
  tingang.group.position.set(0, 0, RUN_Z + 0.25);
  house.add(tingang.group);

  const timeline = timelineOf(run, dMax);
  return {
    doors,
    runner: tingang.group,
    legs: tingang.legs,
    timeline,
    arrivals: arrivalsOf(timeline),
    length: runLength(timeline),
    lastRun: 0,
    startAt: 0,
    sizeMist,
  };
}
