import * as THREE from "three";
import { compact, flatMap, forEach, map } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { makeScreenLabel } from "./zig-three-fit";
import { FACE_W, POST_FOOT, POST_H, POST_TOP, gaugeMats, makeCollar, makeNotch, makePost, type NotchParts } from "./cut-gauge-props";
import { HOUSE_FLOOR, addLake, makeHyacinth, makeKeramba, makeStiltHouse } from "./cut-gauge-lake";

/** What the stage draws: one label per notch ("" for none), and the two tags each notch may wear. */
export interface GaugeSpec {
  readonly labels: string[];
  readonly tagsSub: string[];
  readonly tagsDry: string[];
}

export interface NotchRig extends NotchParts {
  readonly y: number;
  readonly label: THREE.Sprite | null;
  readonly sub: THREE.Sprite;
  readonly dry: THREE.Sprite;
}

export interface GaugeRig {
  readonly notches: NotchRig[];
  readonly water: THREE.Mesh;
  readonly collar: THREE.Mesh;
  readonly floats: THREE.Group[];
  readonly houses: THREE.Group[];
  readonly keramba: THREE.Group;
  /** Screen labels (sized every frame) and the core box of the post (root frame). */
  readonly labels: THREE.Sprite[];
  readonly core: THREE.Box3;
  /** Height of one notch step, and the eased water height. */
  readonly step: number;
  waterY: number;
  /** Set once the water has been placed for the first time. */
  isPlaced: boolean;
}

/** Notch labels hang left of the face board, tags right of it. */
export const LABEL_X = -FACE_W / 2 - 0.06;
export const TAG_X = FACE_W / 2 + 0.06;

const notchLabel = (t: string) => makeScreenLabel(t, "#fbf3e2", "#2b2118");
const subTag = (t: string) => makeScreenLabel(t, "#1f7f78", "#ffffff");
const dryTag = (t: string) => makeScreenLabel(t, "#7a5534", "#fff3dc");

/** Builds the lake, the gauge with its notches (bottom to top), the stilt houses, the keramba and the hyacinth rafts. */
export function buildGaugeScene(scene: THREE.Scene, root: THREE.Group, spec: GaugeSpec): GaugeRig {
  const m = gaugeMats();
  const water = addLake(scene, root, m);
  const n = spec.labels.length;
  const step = POST_H / Math.max(1, n - 1);
  const notches = map(spec.labels, (text, i): NotchRig => {
    const y = i * step;
    const parts = makeNotch(y, text !== "", step, i);
    const label = text ? notchLabel(text) : null;
    label?.center.set(1, 0.5);
    label?.position.set(LABEL_X, y, 0.1);
    const sub = subTag(spec.tagsSub[i] ?? "");
    const dry = dryTag(spec.tagsDry[i] ?? "");
    sub.center.set(0, 0.5);
    dry.center.set(0, 0.5);
    sub.visible = false;
    dry.visible = false;
    addAll(root, parts.bar, parts.hit, label, sub, dry);
    return { ...parts, y, label, sub, dry };
  });
  const collar = makeCollar(m);
  const houses = [makeStiltHouse(m), makeStiltHouse(m)];
  houses[1].rotation.y = -0.35;
  const keramba = makeKeramba(m);
  const floats = map([[-1.2, 0.9, 7, 0], [0.9, 1.1, 6, 1.3], [-0.7, -0.9, 5, 2.1]] as const, ([x, z, k, seed]) => {
    const raft = makeHyacinth(m, k, seed);
    raft.position.set(x, 0, z);
    return raft;
  });
  addAll(root, makePost(m), collar, ...houses, keramba, ...floats);
  const labels = flatMap(notches, ({ label, sub, dry }) => compact([label, sub, dry]));
  const core = new THREE.Box3(new THREE.Vector3(-0.2, POST_FOOT + 0.3, -0.2), new THREE.Vector3(0.2, POST_TOP, 0.2));
  return { notches, water, collar, floats: [...floats, keramba], houses, keramba, labels, core, step, waterY: 0, isPlaced: false };
}

/** The scenery's box (root frame), after `placeScenery` has moved it. */
export function sceneryBox(rig: GaugeRig) {
  const box = rig.core.clone();
  forEach(rig.houses, ({ position }) => box.union(new THREE.Box3(new THREE.Vector3(position.x - 0.6, POST_FOOT + 0.3, position.z - 0.45), new THREE.Vector3(position.x + 0.6, HOUSE_FLOOR + 1.05, position.z + 0.45))));
  const k = rig.keramba.position;
  // The keramba rides the water; its box keeps one height so the view does not follow it up and down.
  return box.union(new THREE.Box3(new THREE.Vector3(k.x - 0.5, -0.4, k.z - 0.5), new THREE.Vector3(k.x + 0.5, 0.35, k.z + 0.5)));
}

/** On a narrow stage the houses and the keramba draw in behind the post; on a wide one they spread along the shore. */
export function placeScenery(rig: GaugeRig, aspect: number) {
  const t = Math.max(0, Math.min(1, (aspect - 0.7) / 0.9));
  rig.houses[0].position.set(-1.1 - 0.9 * t, 0, -1.7);
  rig.houses[1].position.set(1.2 + 1.3 * t, 0, -2.3);
  rig.keramba.position.x = 1.35 + 0.9 * t;
  rig.keramba.position.z = -0.7 + 0.2 * t;
}
