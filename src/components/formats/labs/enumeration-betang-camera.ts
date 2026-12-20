import * as THREE from "three";
import { clamp } from "lodash-es";
import { GAP } from "./enumeration-betang-props";
import type { OrbitState } from "./three-orbit-pick";

/**
 * Framing of the longhouse. The stage is 400 px tall with a 40° field of view, so at distance d one scene
 * unit is 400 / (2 d tan 20°) ≈ 549.5 / d CSS px. Plaque digits are ≈ 0.112 units tall, badge digits
 * ≥ 0.109 units (a two-turn badge such as "23,24"; one number is ≈ 0.157).
 * - Desktop (canvas ≈ 900–1150 px wide): d is set so FRAME_DOORS doors fill the width, d ≈ 8.0 / aspect
 *   ≈ 2.8–3.6, giving digits of ≥ 16 px.
 * - Phone (canvas ≈ 343 px, aspect ≈ 0.86): d is capped at D_MAX = 4.8, giving digits of ≥ 12.5 px with
 *   ≈ 6.5 doors in view; the camera then follows Tingang along the gallery.
 */
const FRAME_DOORS = 13;
/** The door at the middle of the frame when Tingang is near the staircase (the frame shows −4 … 8). */
const FRAME_CENTER = 2;
const DISTANCE_MIN = 2.6;
const DISTANCE_MAX = 4.8;
/** The camera looks slightly down on the gallery, so the staircase log falls below the row of doors. */
const PITCH = 0.32;
const LOOK = { y: 0.48, z: -0.15 };
const FOLLOW = 0.06;

export interface BetangCamera {
  /** Eased pan along the gallery (scene x of the frame centre). */
  x: number;
}

export const createBetangCamera = (): BetangCamera => ({ x: FRAME_CENTER * GAP });

/** Places the camera for this frame: distance from the aspect, pan that keeps Tingang in view, orbit from the drag. */
export function frameBetang(
  camera: THREE.PerspectiveCamera,
  otherCamera: BetangCamera,
  orbit: OrbitState,
  runnerX: number,
  lowestDoor: number,
  highestDoor: number
) {
  const tanHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = clamp((FRAME_DOORS * GAP) / (2 * tanHeight * camera.aspect), DISTANCE_MIN, DISTANCE_MAX);
  const halfWidth = tanHeight * camera.aspect * distance;
  const margin = Math.min(halfWidth * 0.4, 3 * GAP);
  /** The pan may bring the end doors of the stretch just inside the clear part of the frame, never past them. */
  const low = lowestDoor * GAP + halfWidth * 0.6;
  const high = highestDoor * GAP - halfWidth * 0.6;
  const follow = clamp(FRAME_CENTER * GAP, runnerX - halfWidth + margin, runnerX + halfWidth - margin);
  const desired = low < high ? clamp(follow, low, high) : (low + high) / 2;
  otherCamera.x += (desired - otherCamera.x) * FOLLOW;

  orbit.rotation.y = clamp(orbit.rotation.y, -0.5, 0.5);
  orbit.rotation.x = clamp(orbit.rotation.x, -0.18, 0.35);
  const pitch = PITCH + orbit.rotation.x;
  const yaw = orbit.rotation.y;
  const target = new THREE.Vector3(otherCamera.x, LOOK.y, LOOK.z);
  camera.position.set(
    target.x + distance * Math.sin(yaw) * Math.cos(pitch),
    target.y + distance * Math.sin(pitch),
    target.z + distance * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(target);
}
