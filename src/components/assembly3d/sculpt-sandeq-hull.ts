import * as THREE from "three";
import { clamp, forEach, map, range } from "lodash-es";
import { addAll } from "@/lib/three-add";

/** Materials a sandeq needs besides its painted sides: bamboo for the outriggers, wood, and sailcloth. */
export interface SandeqHullMats {
  readonly bamboo: THREE.Material;
  readonly wood: THREE.Material;
  readonly cloth: THREE.Material;
}

/** A sandeq's proportions: long, very narrow, and shallow (half-length, beam, depth amidships). */
export interface HullSize {
  readonly half: number;
  readonly beam: number;
}

const rodMesh = (from: THREE.Vector3, to: THREE.Vector3, r: number, mat: THREE.Material) => {
  const len = from.distanceTo(to);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), mat);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  mesh.castShadow = true;
  return mesh;
};

/** A round rod (bamboo, a boom, a mast) from one point to another. */
export const rod = rodMesh;

/**
 * The hull: a side profile with a rising bow (+x) and stern, extruded across the beam, then pinched towards both
 * ends and towards the keel, so it reads as the slender V-hull of a Mandar sandeq. Keel at y = 0, centred on x and z.
 */
export function sandeqHullGeometry({ half, beam }: HullSize) {
  const shape = new THREE.Shape();
  shape.moveTo(-half - 0.1, 0.46);
  shape.quadraticCurveTo(-half * 0.55, -0.02, 0, 0);
  shape.quadraticCurveTo(half * 0.55, -0.02, half + 0.2, 0.54);
  shape.lineTo(half + 0.12, 0.58);
  shape.quadraticCurveTo(0, 0.26, -half - 0.16, 0.5);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: beam, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, -beam / 2);
  const pos = geo.attributes.position;
  forEach(range(pos.count), (i) => {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ends = Math.sqrt(Math.max(0.03, 1 - (x / (half + 0.2)) ** 4));
    const keel = 0.3 + 0.7 * clamp(y / 0.32, 0, 1);
    pos.setZ(i, pos.getZ(i) * ends * keel);
  });
  geo.computeVertexNormals();
  return geo;
}

/** White sides with a red and yellow band along the waterline (the texture's v runs with height y). */
function paintedSides() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 100;
  const ctx = canvas.getContext("2d");
  const band = (from: number, to: number, color: string) => {
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.fillRect(0, 100 - to, 4, to - from);
  };
  band(0, 100, "#f7f3ea");
  band(25, 31, "#c4362b");
  band(31, 34, "#e9b949");
  band(0, 6, "#3d6f8f");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
}

/** The hull: painted sides, a wooden deck and keel (the extrusion's walls). Keel at y = 0. */
export function makeHull(mats: SandeqHullMats, size: HullSize) {
  const body = new THREE.Mesh(sandeqHullGeometry(size), [paintedSides(), mats.wood]);
  body.castShadow = true;
  body.receiveShadow = true;
  return addAll(new THREE.Group(), body);
}

/**
 * The two outriggers (palatto) of bamboo floats, each tied to the hull by two curved booms (baratang) running
 * from the deck down to the floats. `deck` is the boom's height at the hull; the floats ride at `floatY`.
 */
export function makeOutriggers(mats: SandeqHullMats, half: number, side: number, deck: number, floatY: number) {
  const { bamboo, wood } = mats;
  const group = new THREE.Group();
  forEach([-1, 1], (s) => {
    group.add(rod(new THREE.Vector3(-half * 0.72, floatY, s * side), new THREE.Vector3(half * 0.72, floatY, s * side), 0.055, bamboo));
    forEach([-0.36, 0.36], (fx) => {
      const x = fx * half;
      const knee = new THREE.Vector3(x, deck + 0.05, s * side * 0.55);
      addAll(group, rod(new THREE.Vector3(x, deck, 0), knee, 0.035, wood), rod(knee, new THREE.Vector3(x, floatY + 0.04, s * side), 0.035, wood));
    });
  });
  return group;
}

/** The mast stepped at `mastX`, with the sail furled along a boom slanting aft, as it waits for the inspection. */
export function makeMast(mats: SandeqHullMats, mastX: number, deck: number, top: number) {
  const { cloth, wood } = mats;
  const group = new THREE.Group();
  const foot = new THREE.Vector3(mastX, deck, 0);
  const boomFrom = new THREE.Vector3(mastX, deck + 0.28, 0);
  const boomTo = new THREE.Vector3(mastX - 2.1, deck + 0.55, 0);
  const furl = rod(boomFrom.clone().lerp(boomTo, 0.06), boomFrom.clone().lerp(boomTo, 0.94), 0.07, cloth);
  return addAll(
    group,
    rod(foot, new THREE.Vector3(mastX, top, 0), 0.035, wood),
    rod(boomFrom, boomTo, 0.025, wood),
    furl,
    ...map([-1, 1], (side) => rod(new THREE.Vector3(mastX, top - 0.05, 0), new THREE.Vector3(mastX + 0.25, deck, side * 0.22), 0.006, wood))
  );
}

/** A sawhorse trestle across the beam: a top bar along z on two splayed pairs of legs. Origin on the sand. */
export function makeTrestle(mat: THREE.Material, height: number, width: number) {
  const group = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, width), mat);
  bar.position.y = height - 0.035;
  group.add(bar);
  forEach([-1, 1], (sz) =>
    forEach([-1, 1], (sx) => group.add(rod(new THREE.Vector3(0, height - 0.06, sz * width * 0.38), new THREE.Vector3(sx * 0.16, 0, sz * width * 0.45), 0.025, mat)))
  );
  return group;
}
