import * as THREE from "three";
import { map, range } from "lodash-es";
import type { GamePalette } from "../engine";
import { makeRisoMaterial } from "../engine";
import { makeBoat, type Boat, type BoatLook } from "./boat";
import { hullOf, LABEL_Y, SIZE, type Plan } from "./plan";
import { sizeOf } from "./rules";
import { label, retext } from "./sprites";
import type { Isle, Spec } from "./types";

/**
 * Both fleets of the level: one kora-kora per drawn element, a tag per boat
 * (left at its home slot when its berth lies beyond the drawn quay), and a
 * faded hull for every ghost slot of the waiting rows. The view sets a pose
 * for each boat; boats glide to it, appear at it when they were hidden, and
 * sail out of sight when they leave the drawn strait.
 */

export const keyOf = (isle: Isle, id: string) => `${isle}:${id}`;

export interface Pose {
  x: number;
  z: number;
  look: BoatLook;
  /** Sail toward the pose and vanish there (a berth beyond the drawn quay). */
  exit?: boolean;
}

export function makeFleet(spec: Spec, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const boats = new Map<string, Boat>();
  const tags = new Map<string, THREE.Sprite>();
  const poses = new Map<string, Pose | null>();
  (["a", "b"] as Isle[]).forEach((isle) => {
    const fleet = isle === "a" ? spec.a : spec.b;
    fleet.items.forEach((id) => {
      const boat = makeBoat(isle, id, sizeOf(fleet, id), palette, plan.k);
      boat.group.visible = false;
      const tag = label(" ", { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: SIZE.label });
      tag.scale.multiplyScalar(plan.k);
      tag.userData.k = plan.k;
      tag.visible = false;
      boats.set(keyOf(isle, id), boat);
      tags.set(keyOf(isle, id), tag);
      group.add(boat.group, tag);
    });
  });
  const ghostMat = makeRisoMaterial({ color: "#6e3b1f", halftone: 0.3, transparent: true, opacity: 0.3 });
  const ghostGeo = new THREE.BoxGeometry(0.26, 0.1, hullOf(1));
  const ghosts = { a: map(range(plan.W), () => new THREE.Mesh(ghostGeo, ghostMat)), b: map(range(plan.W), () => new THREE.Mesh(ghostGeo, ghostMat)) };
  [...ghosts.a, ...ghosts.b].forEach((g) => {
    g.visible = false;
    group.add(g);
  });

  /** Pose a boat (null hides it). A hidden boat appears at its pose instead of gliding there. */
  const setPose = (key: string, pose: Pose | null) => {
    const boat = boats.get(key);
    if (!boat) return;
    const was = poses.get(key);
    poses.set(key, pose);
    if (!pose) return void (boat.group.visible = false);
    boat.setLook(pose.look);
    if (!boat.group.visible && !pose.exit) {
      boat.group.position.set(pose.x, 0, pose.z);
      boat.group.visible = true;
    }
    if (!was && pose.exit) boat.group.visible = false;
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
      retext(tag, text, { color: palette.ink, background: palette.paper, border: palette.inkSoft, size: SIZE.label });
    }
    tag.position.set(x, LABEL_Y - 0.15, z);
  };

  const setGhost = (isle: Isle, slot: number, x: number | null, z: number) => {
    const g = ghosts[isle][slot];
    if (!g) return;
    g.visible = x !== null;
    g.position.set(x ?? 0, 0, z);
  };

  const tick = (dt: number, elapsed: number) =>
    boats.forEach((boat, key) => {
      const pose = poses.get(key);
      boat.pose(elapsed);
      if (!pose || !boat.group.visible) return;
      const p = boat.group.position;
      const ease = 1 - Math.exp(-dt * 2.6);
      p.x += (pose.x - p.x) * ease;
      p.z += (pose.z - p.z) * ease;
      if (pose.exit && Math.hypot(pose.x - p.x, pose.z - p.z) < 0.25) boat.group.visible = false;
    });

  return { group, boats, setPose, setText, setTag, setGhost, tick };
}

export type Fleet = ReturnType<typeof makeFleet>;
