import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { FunctionKindMember } from "@/data/schema/function-kinds-lab";
import { kerawangMaterial } from "@/components/assembly3d/sculpt-saman-kerawang";
import {
  createSamanFigureMaterials,
  makeSamanDancer,
  type SamanDancer,
} from "@/components/assembly3d/sculpt-saman-dancer";
import { makeLabelSprite } from "./three-label";

type Index = 0 | 1 | 2 | 3;

export const MATERIAL_GAP = 0.82;
export const MATERIAL_Z = 0.55;
export const WAIT_Z = -1.05;

export interface MaterialRig {
  readonly id: string;
  readonly base: THREE.Vector3;
  readonly glow: THREE.MeshBasicMaterial;
}

export interface DancerRig {
  readonly id: string;
  readonly figure: SamanDancer;
  readonly home: THREE.Vector3;
}

export interface RowRig {
  readonly seats: MaterialRig[];
  readonly dancers: DancerRig[];
}

/** x of slot i of a centred row of n. */
export const slotX = (index: number, slotCount: number) => (index - (slotCount - 1) / 2) * MATERIAL_GAP;

function addLights(scene: THREE.Scene) {
  scene.fog = new THREE.Fog(0x9fb8c4, 7, 17);
  scene.add(new THREE.HemisphereLight(0xeaf2f5, 0x3a2a1c, 1.0));
  const sun = new THREE.DirectionalLight(0xffe6c2, 1.7);
  sun.position.set(3, 6, 4);
  scene.add(sun);
}

/** A pine of the Gayo highlands: a trunk and three stacked cones. */
function pine(x: number, z: number, height: number) {
  const group = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ color: 0x5a3c25, roughness: 0.9 });
  const needles = new THREE.MeshStandardMaterial({ color: 0x2f5d3a, roughness: 0.85 });
  group.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, height * 0.5, 8), bark));
  const addNeedleCone = (heightShare: number, index: number) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42 - index * 0.1, height * 0.38, 10), needles);
    cone.position.y = height * heightShare;
    group.add(cone);
  };
  forEach([0.35, 0.6, 0.82], addNeedleCone);
  group.position.set(x, -0.1, z);
  return group;
}

const createHill = (x: number, index: Index) => {
  const hill = new THREE.Mesh(
    new THREE.ConeGeometry(2.6 + (index % 2), 2.2 + (index % 2) * 0.8, 24),
    new THREE.MeshStandardMaterial({ color: 0x3f6b4a, roughness: 0.95 })
  );
  hill.position.set(x, 0.9, -10.5);
  return hill;
};
const plantPine = ([x, z, height]: number[]) => pine(x, z, height);

/** The village floor of planks, Lake Lut Tawar behind it, and pines on the far shore. */
function addSetting(root: THREE.Group) {
  const planks = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.12, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.7 })
  );
  planks.position.set(0, -0.06, -0.15);
  const lake = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 10),
    new THREE.MeshStandardMaterial({ color: 0x3f7f98, roughness: 0.25, metalness: 0.1 })
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.14, -6.6);
  const hills = map([-5, -1.5, 2.5, 6], createHill);
  root.add(
    planks,
    lake,
    ...hills,
    ...map(
      [
        [-3.6, -2.2, 1.9],
        [3.5, -2.4, 2.2],
        [-4.4, -3.4, 2.4],
        [4.4, -3.2, 1.8],
      ],
      plantPine
    )
  );
}

/** One kerawang mat with a flat glow frame under it (status colour) and its name in front. */
function addMaterial(root: THREE.Group, member: FunctionKindMember, x: number, seed: number): MaterialRig {
  const base = new THREE.Vector3(x, 0, MATERIAL_Z);
  const glow = new THREE.MeshBasicMaterial({ color: 0xe6be5c, transparent: true, opacity: 0, depthWrite: false });
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.54), glow);
  frame.rotation.x = -Math.PI / 2;
  frame.position.set(x, 0.006, MATERIAL_Z);
  const material = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.02, 0.42), kerawangMaterial(seed));
  material.position.set(x, 0.012, MATERIAL_Z);
  const tag = makeLabelSprite(member.name, "#2a1d12", "#f3ead8");
  tag.scale.set(0.62, 0.31, 1);
  tag.position.set(x, 0.12, MATERIAL_Z + 0.42);
  root.add(frame, material, tag);
  return { id: member.id, base, glow };
}

/** Builds the row: the setting, |B| mats in front, and |A| dancers waiting at the back. */
export function buildRowScene(
  scene: THREE.Scene,
  root: THREE.Group,
  dancers: FunctionKindMember[],
  wovenMaterials: FunctionKindMember[]
): RowRig {
  addLights(scene);
  addSetting(root);
  const figureMaterials = createSamanFigureMaterials();
  const createMaterialRig = (member: FunctionKindMember, index: number) =>
    addMaterial(root, member, slotX(index, wovenMaterials.length), index);
  const materialRigs = map(wovenMaterials, createMaterialRig);
  const createDancerRig = ({ id, name }: FunctionKindMember, index: number) => {
    const figure = makeSamanDancer(figureMaterials, id);
    const home = new THREE.Vector3(slotX(index, dancers.length), 0, WAIT_Z);
    figure.group.position.copy(home);
    const tag = makeLabelSprite(name, "#3a2516", "#f6ead2");
    tag.scale.set(0.56, 0.28, 1);
    tag.position.y = 0.86;
    figure.group.add(tag);
    root.add(figure.group);
    return { id, figure, home };
  };
  const dancerRigs = map(dancers, createDancerRig);
  return { seats: materialRigs, dancers: dancerRigs };
}
