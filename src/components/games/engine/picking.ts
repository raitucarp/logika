import * as THREE from "three";
import { compact, keyBy, map } from "lodash-es";
import { AMBIGUOUS_RING_SPAN, chooseReachedTarget, firstMetRing, type RingHit } from "./reach-choice";
import { screenSmallerSide } from "./screen-size";
import {
  RING_INDICES,
  TOUCH_FLOOR_PIXELS,
  ringPointsInside,
  watchPointerKind,
  type RingPoint,
  type ScreenPoint,
} from "./touch-reach";
import type { TileCoordinate } from "./types";

const UP = new THREE.Vector3(0, 1, 0);

/** Nearest ancestor (or self) flagged with `userData.pick`. */
const pickableAncestor = (node: THREE.Object3D | null): THREE.Object3D | null => {
  if (!node) return null;
  const { userData, parent } = node;
  return userData.pick ? node : pickableAncestor(parent);
};

/** True when the object and every ancestor are visible (three's raycaster ignores `visible`). */
const isShown = (node: THREE.Object3D | null): boolean => !node || (node.visible && isShown(node.parent));

/** A label drawn over the scene (depth test off): it is seen on top, so it wins the pick. */
const isOverlayHit = ({ object }: THREE.Intersection) => object instanceof THREE.Sprite && !object.material.depthTest;

const isPickableHit = ({ object }: THREE.Intersection) => pickableAncestor(object) !== null && isShown(object);

/** Flagged `pickFirst`: it wins over nearer hits (a boat over its berth's wide hit box). */
const isFirstChoiceHit = ({ object }: THREE.Intersection) => pickableAncestor(object)?.userData.pickFirst === true;

/** Labels drawn on top first, then first choices, then the nearest hit. */
const chooseOwner = (hits: readonly THREE.Intersection[]) => {
  const pickableHits = hits.filter(isPickableHit);
  const [nearestHit] = pickableHits;
  const chosenHit = pickableHits.find(isOverlayHit) ?? pickableHits.find(isFirstChoiceHit) ?? nearestHit;
  return chosenHit ? pickableAncestor(chosenHit.object) : null;
};

/** A ring point and the owner it met, if any. */
interface OwnerRingHit extends RingHit {
  readonly owner: THREE.Object3D | null;
}

export function createPicker(camera: THREE.Camera, canvas: HTMLCanvasElement, root: THREE.Object3D) {
  const raycaster = new THREE.Raycaster();
  const deviceCoordinates = new THREE.Vector2();
  const pointerKind = watchPointerKind(canvas);

  const aim = (clientX: number, clientY: number) => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const deviceX = ((clientX - left) / width) * 2 - 1;
    const deviceY = -((clientY - top) / height) * 2 + 1;
    deviceCoordinates.set(deviceX, deviceY);
    raycaster.setFromCamera(deviceCoordinates, camera);
    return raycaster;
  };

  /** Only what lies right under the pointer, for any pointer. */
  const pickExact = (clientX: number, clientY: number, targets: THREE.Object3D[] = root.children) =>
    chooseOwner(aim(clientX, clientY).intersectObjects(targets, true));

  /** Ring by ring outward, stopping one ring past the first that meets a target: the choice needs no more. */
  const gatherRingHits = (
    tap: ScreenPoint,
    targets: THREE.Object3D[],
    ringIndex: number,
    gathered: readonly OwnerRingHit[]
  ): readonly OwnerRingHit[] => {
    const firstRing = firstMetRing(gathered);
    const isPastChoice = firstRing !== null && ringIndex > firstRing + AMBIGUOUS_RING_SPAN;
    if (ringIndex >= RING_INDICES.length || isPastChoice) return gathered;
    const hitAtPoint = ({ x, y, ringIndex: pointRing }: RingPoint): OwnerRingHit => {
      const owner = pickExact(x, y, targets);
      return { ringIndex: pointRing, targetId: owner ? owner.uuid : null, owner };
    };
    const ringHits = map(ringPointsInside(tap, ringIndex, canvas.getBoundingClientRect()), hitAtPoint);
    return gatherRingHits(tap, targets, ringIndex + 1, [...gathered, ...ringHits]);
  };

  /** For a finger that landed on nothing pickable: the one small target it plainly meant, else nothing. */
  const pickWithinReach = (clientX: number, clientY: number, targets: THREE.Object3D[]) => {
    const ringHits = gatherRingHits({ x: clientX, y: clientY }, targets, 0, []);
    const ownersById = keyBy(compact(map(ringHits, "owner")), "uuid");
    const bounds = canvas.getBoundingClientRect();
    const isSmallTarget = (targetId: string) =>
      screenSmallerSide(ownersById[targetId], camera, bounds) < TOUCH_FLOOR_PIXELS;
    const chosenId = chooseReachedTarget(ringHits, isSmallTarget);
    return chosenId ? ownersById[chosenId] : null;
  };

  /** What lies under the pointer; a finger that missed may take a small target it plainly meant (`reach-choice.ts`). */
  const pick = (clientX: number, clientY: number, targets: THREE.Object3D[] = root.children) => {
    const owner = pickExact(clientX, clientY, targets);
    if (owner || !pointerKind.isCoarse()) return owner;
    return pickWithinReach(clientX, clientY, targets);
  };

  const pickGround = (clientX: number, clientY: number, height = 0) => {
    const groundPlane = new THREE.Plane(UP, -height);
    const groundPoint = new THREE.Vector3();
    const { ray } = aim(clientX, clientY);
    return ray.intersectPlane(groundPlane, groundPoint);
  };

  const pickTile = (clientX: number, clientY: number): TileCoordinate | null => {
    const groundPoint = pickGround(clientX, clientY);
    return groundPoint && { x: Math.round(groundPoint.x), z: Math.round(groundPoint.z) };
  };

  return { pick, pickExact, pickGround, pickTile, releasePicker: pointerKind.release };
}
