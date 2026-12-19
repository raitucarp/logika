import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import type { FnbMember } from "@/data/schema/function-basics-lab";
import { MILL_COLORS, makeBakul, makeHalo, makeSack, makeWheel } from "./fnb-mill-props";
import type { ChuteRig } from "./fnb-mill-chutes";

/** Sacks wait on the loft at this height and depth; bakul stand on the floor in front. */
export const LOFT = { y: 1.35, z: -0.85 };
export const FLOOR = { y: 0, z: 1.0 };
const GAP = 0.95;

export interface SackRig {
  readonly id: string;
  readonly rest: THREE.Vector3;
  readonly g: THREE.Group;
  readonly hit: THREE.Mesh;
  readonly haloMat: THREE.MeshBasicMaterial;
}

export interface BasketRig {
  readonly id: string;
  readonly pos: THREE.Vector3;
  readonly hit: THREE.Mesh;
  readonly haloMat: THREE.MeshBasicMaterial;
}

export interface MillRig {
  readonly sacks: SackRig[];
  readonly baskets: BasketRig[];
  readonly wheel: THREE.Group;
  readonly chuteGroup: THREE.Group;
  chutes: ChuteRig[];
  chuteSig: string;
  /** Run that the sacks are acting out, and when (in stage seconds) it began. */
  run: { id: number; at: number };
  wheelSpeed: number;
}

const rowX = (i: number, n: number) => (i - (n - 1) / 2) * GAP;

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x1c3a36, 1.0));
  const sun = new THREE.DirectionalLight(0xffd9a8, 1.9);
  sun.position.set(4, 7, 5);
  const rim = new THREE.DirectionalLight(0x9fe0d6, 0.5);
  rim.position.set(-5, 3, -4);
  scene.add(sun, rim);
}

/** The Martapura water, the ulin floor of the mill, and the loft plank on two posts. */
function makeMillHouse(width: number) {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ color: MILL_COLORS.water, roughness: 0.25, metalness: 0.1 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.32;
  const ulin = new THREE.MeshStandardMaterial({ color: MILL_COLORS.ulin, roughness: 0.7 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.14, 3.2), ulin);
  floor.position.set(0, -0.07, 0.1);
  floor.receiveShadow = true;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: MILL_COLORS.ulinLight, roughness: 0.6 }));
  plank.position.set(0, LOFT.y - 0.04, LOFT.z);
  const posts = map([-1, 1], (s) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, LOFT.y, 0.1), ulin);
    post.position.set(s * (width / 2 + 0.25), LOFT.y / 2 - 0.04, LOFT.z);
    return post;
  });
  const stilts = times(6, (i) => {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10), ulin);
    stilt.position.set((i % 3 - 1) * (width / 2 + 0.4), -0.4, i < 3 ? -1.35 : 1.55);
    return stilt;
  });
  g.add(water, floor, plank, ...posts, ...stilts);
  return g;
}

/** Builds the mill: lights, house, the kincir by the left wall, one sack per argument, one bakul per value. */
export function buildMillScene(scene: THREE.Scene, root: THREE.Group, domain: FnbMember[], codomain: FnbMember[]): MillRig {
  addLights(scene);
  const width = Math.max(domain.length, codomain.length) * GAP;
  root.add(makeMillHouse(width));
  const { g: wheelGroup, spin } = makeWheel();
  wheelGroup.position.set(-(width / 2 + 0.78), 0.55, 0);
  wheelGroup.rotation.y = Math.PI / 2;
  wheelGroup.scale.setScalar(0.85);
  root.add(wheelGroup);

  const sacks = map(domain, ({ id, name }, i): SackRig => {
    const { g, body } = makeSack(id, name);
    const rest = new THREE.Vector3(rowX(i, domain.length), LOFT.y, LOFT.z);
    g.position.copy(rest);
    const { ring, mat } = makeHalo(0.24, 0.34);
    ring.position.y = 0.01;
    g.add(ring);
    root.add(g);
    return { id, rest, g, hit: body, haloMat: mat };
  });
  const baskets = map(codomain, ({ id, name }, i): BasketRig => {
    const { g, wall } = makeBakul(id, name);
    const pos = new THREE.Vector3(rowX(i, codomain.length), FLOOR.y, FLOOR.z);
    g.position.copy(pos);
    const { ring, mat } = makeHalo(0.34, 0.46);
    ring.position.y = 0.012;
    g.add(ring);
    root.add(g);
    return { id, pos, hit: wall, haloMat: mat };
  });
  const chuteGroup = new THREE.Group();
  root.add(chuteGroup);
  forEach([...map(sacks, "hit"), ...map(baskets, "hit")], (h) => h.updateMatrixWorld());
  return { sacks, baskets, wheel: spin, chuteGroup, chutes: [], chuteSig: "", run: { id: 0, at: 0 }, wheelSpeed: 0.6 };
}
