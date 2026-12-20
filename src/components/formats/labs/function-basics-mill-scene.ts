import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import type { FunctionBasicsMember } from "@/data/schema/function-basics-lab";
import { MILL_COLORS, makeBakul, makeHalo, makeSack, makeWheel } from "./function-basics-mill-props";
import type { ChuteRig } from "./function-basics-mill-chutes";

/** Sacks wait on the loft at this height and depth; bakul stand on the floor in front. */
export const LOFT = { y: 1.35, z: -0.85 };
export const FLOOR = { y: 0, z: 1.0 };
const GAP = 0.95;

export interface SackRig {
  readonly id: string;
  readonly rest: THREE.Vector3;
  readonly group: THREE.Group;
  readonly hit: THREE.Mesh;
  readonly haloMaterial: THREE.MeshBasicMaterial;
}

export interface BasketRig {
  readonly id: string;
  readonly position: THREE.Vector3;
  readonly hit: THREE.Mesh;
  readonly haloMaterial: THREE.MeshBasicMaterial;
}

export interface MillRig {
  readonly sacks: SackRig[];
  readonly baskets: BasketRig[];
  readonly wheel: THREE.Group;
  readonly chuteGroup: THREE.Group;
  chutes: ChuteRig[];
  chuteSignature: string;
  /** Run that the sacks are acting out, and when (in stage seconds) it began. */
  run: { id: number; at: number };
  wheelSpeed: number;
}

const rowX = (index: number, itemCount: number) => (index - (itemCount - 1) / 2) * GAP;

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
  const group = new THREE.Group();
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshStandardMaterial({ color: MILL_COLORS.water, roughness: 0.25, metalness: 0.1 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.32;
  const ulin = new THREE.MeshStandardMaterial({ color: MILL_COLORS.ulin, roughness: 0.7 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.14, 3.2), ulin);
  floor.position.set(0, -0.07, 0.1);
  floor.receiveShadow = true;
  const plank = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.6, 0.08, 0.6),
    new THREE.MeshStandardMaterial({ color: MILL_COLORS.ulinLight, roughness: 0.6 })
  );
  plank.position.set(0, LOFT.y - 0.04, LOFT.z);
  const createPost = (side: number) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, LOFT.y, 0.1), ulin);
    post.position.set(side * (width / 2 + 0.25), LOFT.y / 2 - 0.04, LOFT.z);
    return post;
  };
  const posts = map([-1, 1], createPost);
  const createStilt = (index: number) => {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 10), ulin);
    stilt.position.set(((index % 3) - 1) * (width / 2 + 0.4), -0.4, index < 3 ? -1.35 : 1.55);
    return stilt;
  };
  const stilts = times(6, createStilt);
  group.add(water, floor, plank, ...posts, ...stilts);
  return group;
}

const updateMatrixWorldForBuildMillScene = (mesh: THREE.Mesh) => mesh.updateMatrixWorld();

/** Builds the mill: lights, house, the kincir by the left wall, one sack per argument, one bakul per value. */
export function buildMillScene(
  scene: THREE.Scene,
  root: THREE.Group,
  domain: FunctionBasicsMember[],
  codomain: FunctionBasicsMember[]
): MillRig {
  addLights(scene);
  const width = Math.max(domain.length, codomain.length) * GAP;
  root.add(makeMillHouse(width));
  const { group: wheelGroup, spin } = makeWheel();
  wheelGroup.position.set(-(width / 2 + 0.78), 0.55, 0);
  wheelGroup.rotation.y = Math.PI / 2;
  wheelGroup.scale.setScalar(0.85);
  root.add(wheelGroup);
  const createSack = ({ id, name }: FunctionBasicsMember, index: number): SackRig => {
    const { group, body } = makeSack(id, name);
    const rest = new THREE.Vector3(rowX(index, domain.length), LOFT.y, LOFT.z);
    group.position.copy(rest);
    const { ring, material } = makeHalo(0.24, 0.34);
    ring.position.y = 0.01;
    group.add(ring);
    root.add(group);
    return { id, rest, group, hit: body, haloMaterial: material };
  };

  const sacks = map(domain, createSack);
  const createBasket = ({ id, name }: FunctionBasicsMember, index: number): BasketRig => {
    const { group, wall } = makeBakul(id, name);
    const position = new THREE.Vector3(rowX(index, codomain.length), FLOOR.y, FLOOR.z);
    group.position.copy(position);
    const { ring, material } = makeHalo(0.34, 0.46);
    ring.position.y = 0.012;
    group.add(ring);
    root.add(group);
    return { id, position, hit: wall, haloMaterial: material };
  };
  const baskets = map(codomain, createBasket);
  const chuteGroup = new THREE.Group();
  root.add(chuteGroup);
  forEach([...map(sacks, "hit"), ...map(baskets, "hit")], updateMatrixWorldForBuildMillScene);
  return {
    sacks,
    baskets,
    wheel: spin,
    chuteGroup,
    chutes: [],
    chuteSignature: "",
    run: { id: 0, at: 0 },
    wheelSpeed: 0.6,
  };
}
