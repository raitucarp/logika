import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { makeScreenLabel } from "./zig-three-fit";
import { makeSasando, mesh, standard, type SasandoRig } from "./cauchy-sasando-props";
import { SCALE, makeScale, yAt, type ScaleRig } from "./cauchy-sasando-scale";

/** The sasando stands left of the scale. */
export const SASANDO_X = -1.15;
/** Tag colours: f coral, g teal, a gold-brown, sup S deep brown. */
export const TAG_BACKGROUND = { upper: "#a8352a", lower: "#1f6f68", midpoint: "#8a5a12", leastUpperBound: "#4a3020" };
/** Tags of f, a and g sit in fixed rows right of the scale (shares of the view), joined to their marks by hairlines. */
export const TAG_ROW = { upper: 0.86, midpoint: 0.5, lower: 0.14 };
const TAG_X = SCALE.x + SCALE.width / 2 + 0.36;
const TUBE_TOP = 2.02;

export type SasTagKey = "upper" | "lower" | "midpoint" | "leastUpperBound";

export interface SasRig {
  readonly sasando: SasandoRig;
  readonly scale: ScaleRig;
  readonly tags: Record<SasTagKey, THREE.Sprite>;
  readonly leaders: Record<"upper" | "lower" | "midpoint", THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>>;
  readonly labels: THREE.Sprite[];
  readonly targets: THREE.Mesh[];
  readonly bounds: THREE.Box3;
  /** The transition shown: from row `from` to row `to`, progress t (0 → 1). */
  animation: { from: number; to: number; progress: number };
  peg: number;
  last: number;
}

/** Redraws a screen tag when its text changes. */
export function relabel(sprite: THREE.Sprite, text: string, background: string) {
  if (sprite.userData.text === text) return;
  const fresh = makeScreenLabel(text, background);
  const old = sprite.material;
  sprite.material = fresh.material;
  sprite.userData.aspect = fresh.userData.aspect;
  sprite.userData.text = text;
  old.map?.dispose();
  old.dispose();
}

function tag(text: string, background: string, x: number, y: number, anchor: number) {
  const sprite = makeScreenLabel(text, background);
  sprite.userData.text = text;
  sprite.center.set(anchor, 0.5);
  sprite.position.set(x, y, 0.05);
  return sprite;
}

function leader(color: number) {
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  return new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
}

/** A round lontar mat on the floor of Bapa Lodo's workshop, woven in a check of two shades. */
function addMaterial(scene: THREE.Scene, root: THREE.Group) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0xa08458, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.4);
  sun.position.set(-2, 5, 4);
  scene.add(sun);
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const paintWeaveRow = (index: number) => {
      const paintWeaveSquare = (otherIndex: number) => {
        context.fillStyle = (index + otherIndex) % 2 === 0 ? "#d9bd7f" : "#c9a764";
        context.fillRect(index * 16, otherIndex * 16, 16, 16);
      };
      return forEach(range(8), paintWeaveSquare);
    };
    forEach(range(8), paintWeaveRow);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  const material = mesh(
    new THREE.CircleGeometry(3.4, 48),
    standard(0xffffff, { map: tex, roughness: 0.95 }),
    -0.2,
    0,
    0.1
  );
  material.rotation.x = -Math.PI / 2;
  root.add(material);
}

/** Builds the stage: the lontar mat, the sasando, the bamboo scale with its pointers, and the screen tags. */
export function buildSasandoScene(scene: THREE.Scene, root: THREE.Group, texts: Record<SasTagKey, string>): SasRig {
  addMaterial(scene, root);
  const sasando = makeSasando();
  sasando.group.position.x = SASANDO_X;
  const scale = makeScale();
  const tags: Record<SasTagKey, THREE.Sprite> = {
    upper: tag(texts.upper, TAG_BACKGROUND.upper, TAG_X, yAt(TAG_ROW.upper), 0),
    midpoint: tag(texts.midpoint, TAG_BACKGROUND.midpoint, TAG_X, yAt(TAG_ROW.midpoint), 0),
    lower: tag(texts.lower, TAG_BACKGROUND.lower, TAG_X, yAt(TAG_ROW.lower), 0),
    leastUpperBound: tag(
      texts.leastUpperBound,
      TAG_BACKGROUND.leastUpperBound,
      SCALE.x - SCALE.width / 2 - 0.2,
      yAt(0.5),
      1
    ),
  };
  const leaders = { upper: leader(0xa8352a), lower: leader(0x1f6f68), midpoint: leader(0x8a5a12) };
  addAll(root, sasando.group, scale.group, ...map(tags), ...map(leaders));
  const bounds = new THREE.Box3().setFromPoints([
    new THREE.Vector3(SASANDO_X - 0.68, 0, -0.6),
    new THREE.Vector3(SASANDO_X + 0.68, TUBE_TOP, 0.45),
    new THREE.Vector3(SCALE.x + 0.3, SCALE.y1 + 0.12, 0.2),
    new THREE.Vector3(SCALE.x - 0.3, 0, -0.2),
  ]);
  return {
    sasando,
    scale,
    tags,
    leaders,
    labels: map(tags),
    targets: [...scale.targets, ...sasando.targets],
    bounds,
    animation: { from: 0, to: 0, progress: 1 },
    peg: 0,
    last: 0,
  };
}
