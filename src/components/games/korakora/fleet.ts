import * as THREE from "three";
import { map, range } from "lodash-es";
import type { GamePalette } from "../engine";
import { makeRisoMaterial } from "../engine";
import { makeBoat, type Boat, type BoatLook } from "./boat";
import { hullOf, LABEL_Y, SIZE, type Plan } from "./plan";
import { sizeOf } from "./rules";
import { label, retext } from "./sprites";
import type { Isle, Specification } from "./types";

/**
 * Both fleets of the level: one kora-kora per drawn element, a tag per boat
 * (left at its home slot when its berth lies beyond the drawn quay), and a
 * faded hull for every ghost slot of the waiting rows. The view sets a pose
 * for each boat; boats glide to it, appear at it when they were hidden, and
 * sail out of sight when they leave the drawn strait.
 */

export const keyOf = (isle: Isle, id: string) => `${isle}:${id}`;

export interface Pose {
  readonly x: number;
  readonly z: number;
  readonly look: BoatLook;
  /** Sail toward the pose and vanish there (a berth beyond the drawn quay). */
  readonly isExit?: boolean;
}

export function makeFleet(specification: Specification, plan: Plan, palette: GamePalette) {
  const { ink, paper, inkSoft } = palette;
  const { visibleSlots } = plan;
  const { first, second } = specification;
  const group = new THREE.Group();
  const boats = new Map<string, Boat>();
  const tags = new Map<string, THREE.Sprite>();
  const poses = new Map<string, Pose | null>();
  const isles: Isle[] = ["first", "second"];
  const buildIsleFleet = (isle: Isle) => {
    const fleet = isle === "first" ? first : second;
    const addFleetBoat = (id: string) => {
      const boat = makeBoat(isle, id, sizeOf(fleet, id), palette, plan.textScale);
      boat.group.visible = false;
      const tag = label(" ", { color: ink, background: paper, border: inkSoft, size: SIZE.label });
      tag.scale.multiplyScalar(plan.textScale);
      tag.userData.k = plan.textScale;
      tag.visible = false;
      boats.set(keyOf(isle, id), boat);
      tags.set(keyOf(isle, id), tag);
      group.add(boat.group, tag);
    };
    fleet.items.forEach(addFleetBoat);
  };
  isles.forEach(buildIsleFleet);
  const ghostMaterial = makeRisoMaterial({ color: "#6e3b1f", halftone: 0.3, transparent: true, opacity: 0.3 });
  const ghostGeometry = new THREE.BoxGeometry(0.26, 0.1, hullOf(1));
  const createMesh = () => new THREE.Mesh(ghostGeometry, ghostMaterial);
  const ghosts = { first: map(range(visibleSlots), createMesh), second: map(range(visibleSlots), createMesh) };
  const addHiddenGhost = (mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>) => {
    mesh.visible = false;
    group.add(mesh);
  };
  [...ghosts.first, ...ghosts.second].forEach(addHiddenGhost);

  /** Pose a boat (null hides it). A hidden boat appears at its pose instead of gliding there. */
  const setPose = (key: string, pose: Pose | null) => {
    const boat = boats.get(key);
    if (!boat) return;
    const was = poses.get(key);
    poses.set(key, pose);
    if (!pose) return void (boat.group.visible = false);
    boat.setLook(pose.look);
    if (!boat.group.visible && !pose.isExit) {
      boat.group.position.set(pose.x, 0, pose.z);
      boat.group.visible = true;
    }
    if (!was && pose.isExit) boat.group.visible = false;
  };

  const setText = (key: string, text: string) => boats.get(key)?.setText(text);

  /** The tag at a home slot ("0 → ⟨0, 0⟩"); null hides it. */
  const setTag = (key: string, text: string | null, x: number, z: number) => {
    const tag = tags.get(key);
    if (!tag) return;
    tag.visible = text !== null;
    if (text === null) return;
    if (tag.userData.text !== text) {
      tag.userData.text = text;
      retext(tag, text, { color: ink, background: paper, border: inkSoft, size: SIZE.label });
    }
    tag.position.set(x, LABEL_Y - 0.15, z);
  };

  const setGhost = (isle: Isle, slot: number, x: number | null, z: number) => {
    const mesh = ghosts[isle][slot];
    if (!mesh) return;
    mesh.visible = x !== null;
    mesh.position.set(x ?? 0, 0, z);
  };

  const tick = (deltaSeconds: number, elapsed: number) => {
    const sailTowardPose = (boat: Boat, key: string) => {
      const { group } = boat;
      const pose = poses.get(key);
      boat.pose(elapsed);
      if (!pose || !group.visible) return;
      const { position } = group;
      const ease = 1 - Math.exp(-deltaSeconds * 2.6);
      position.x += (pose.x - position.x) * ease;
      position.z += (pose.z - position.z) * ease;
      if (pose.isExit && Math.hypot(pose.x - position.x, pose.z - position.z) < 0.25) group.visible = false;
    };
    return boats.forEach(sailTowardPose);
  };

  return { group, boats, setPose, setText, setTag, setGhost, tick };
}

export type Fleet = ReturnType<typeof makeFleet>;
