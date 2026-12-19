import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";
import { makeScreenLabel } from "./zig-three-fit";
import { makeSasando, mesh, std, type SasandoRig } from "./cau-sasando-props";
import { SCALE, makeScale, yAt, type ScaleRig } from "./cau-sasando-scale";

/** The sasando stands left of the scale. */
export const SASANDO_X = -1.15;
/** Tag colours: f coral, g teal, a gold-brown, sup S deep brown. */
export const TAG_BG = { f: "#a8352a", g: "#1f6f68", a: "#8a5a12", lub: "#4a3020" };
/** Tags of f, a and g sit in fixed rows right of the scale (shares of the view), joined to their marks by hairlines. */
export const TAG_ROW = { f: 0.86, a: 0.5, g: 0.14 };
const TAG_X = SCALE.x + SCALE.w / 2 + 0.36;
const TUBE_TOP = 2.02;

export type SasTagKey = "f" | "g" | "a" | "lub";

export interface SasRig {
  readonly sasando: SasandoRig;
  readonly scale: ScaleRig;
  readonly tags: Record<SasTagKey, THREE.Sprite>;
  readonly leaders: Record<"f" | "g" | "a", THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>>;
  readonly labels: THREE.Sprite[];
  readonly targets: THREE.Mesh[];
  readonly bounds: THREE.Box3;
  /** The transition shown: from row `from` to row `to`, progress t (0 → 1). */
  anim: { from: number; to: number; t: number };
  peg: number;
  last: number;
}

/** Redraws a screen tag when its text changes. */
export function relabel(s: THREE.Sprite, text: string, bg: string) {
  if (s.userData.text === text) return;
  const fresh = makeScreenLabel(text, bg);
  const old = s.material;
  s.material = fresh.material;
  s.userData.aspect = fresh.userData.aspect;
  s.userData.text = text;
  old.map?.dispose();
  old.dispose();
}

function tag(text: string, bg: string, x: number, y: number, anchor: number) {
  const s = makeScreenLabel(text, bg);
  s.userData.text = text;
  s.center.set(anchor, 0.5);
  s.position.set(x, y, 0.05);
  return s;
}

function leader(color: number) {
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.8 }));
}

/** A round lontar mat on the floor of Bapa Lodo's workshop, woven in a check of two shades. */
function addMat(scene: THREE.Scene, root: THREE.Group) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0xa08458, 1.7));
  const sun = new THREE.DirectionalLight(0xffe7c2, 1.4);
  sun.position.set(-2, 5, 4);
  scene.add(sun);
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) forEach(range(8), (i) => forEach(range(8), (j) => {
    ctx.fillStyle = (i + j) % 2 === 0 ? "#d9bd7f" : "#c9a764";
    ctx.fillRect(i * 16, j * 16, 16, 16);
  }));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  const mat = mesh(new THREE.CircleGeometry(3.4, 48), std(0xffffff, { map: tex, roughness: 0.95 }), -0.2, 0, 0.1);
  mat.rotation.x = -Math.PI / 2;
  root.add(mat);
}

/** Builds the stage: the lontar mat, the sasando, the bamboo scale with its pointers, and the screen tags. */
export function buildSasandoScene(scene: THREE.Scene, root: THREE.Group, texts: Record<SasTagKey, string>): SasRig {
  addMat(scene, root);
  const sasando = makeSasando();
  sasando.group.position.x = SASANDO_X;
  const scale = makeScale();
  const tags: Record<SasTagKey, THREE.Sprite> = {
    f: tag(texts.f, TAG_BG.f, TAG_X, yAt(TAG_ROW.f), 0),
    a: tag(texts.a, TAG_BG.a, TAG_X, yAt(TAG_ROW.a), 0),
    g: tag(texts.g, TAG_BG.g, TAG_X, yAt(TAG_ROW.g), 0),
    lub: tag(texts.lub, TAG_BG.lub, SCALE.x - SCALE.w / 2 - 0.2, yAt(0.5), 1),
  };
  const leaders = { f: leader(0xa8352a), g: leader(0x1f6f68), a: leader(0x8a5a12) };
  addAll(root, sasando.group, scale.group, ...map(tags), ...map(leaders));
  const bounds = new THREE.Box3().setFromPoints([
    new THREE.Vector3(SASANDO_X - 0.68, 0, -0.6),
    new THREE.Vector3(SASANDO_X + 0.68, TUBE_TOP, 0.45),
    new THREE.Vector3(SCALE.x + 0.3, SCALE.y1 + 0.12, 0.2),
    new THREE.Vector3(SCALE.x - 0.3, 0, -0.2),
  ]);
  return {
    sasando, scale, tags, leaders,
    labels: map(tags),
    targets: [...scale.targets, ...sasando.targets],
    bounds,
    anim: { from: 0, to: 0, t: 1 },
    peg: 0,
    last: 0,
  };
}

