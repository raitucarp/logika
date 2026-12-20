import * as THREE from "three";
import { castArray, find, flatMap, forEach, join, map } from "lodash-es";
import type { FunctionBasicsArrow } from "@/data/schema/function-basics-lab";
import { MILL_COLORS } from "./function-basics-mill-props";
import type { MillRig } from "./function-basics-mill-scene";

/** One bamboo chute from a sack on the loft down to a bakul on the floor. */
export interface ChuteRig {
  readonly from: string;
  readonly to: string;
  readonly curve: THREE.CatmullRomCurve3;
  readonly material: THREE.MeshStandardMaterial;
}

/** Sacks ride this far above the chute's centre line. */
export const RIDE = 0.17;

export const chuteSignatureOf = (arrows: FunctionBasicsArrow[]) => {
  const writeArrowSignature = ({ from, to }: FunctionBasicsArrow) => `${from}>${to}`;
  return join(map(arrows, writeArrowSignature), ",");
};

/** From just under the sack, out over the loft's lip, and down into the mouth of the bakul. */
export function chuteCurve(from: THREE.Vector3, to: THREE.Vector3) {
  const start = from.clone().add(new THREE.Vector3(0, -0.02, 0.22));
  const lip = new THREE.Vector3(from.x + (to.x - from.x) * 0.25, from.y - 0.18, from.z + 0.55);
  const low = new THREE.Vector3(from.x + (to.x - from.x) * 0.75, to.y + 0.62, to.z - 0.45);
  const end = to.clone().add(new THREE.Vector3(0, 0.36, -0.05));
  return new THREE.CatmullRomCurve3([start, lip, low, end]);
}

const disposeMaterial = (material: THREE.Material) => material.dispose();
const disposeMeshChild = (child: THREE.Object3D) => {
  if (!(child instanceof THREE.Mesh)) return;
  child.geometry.dispose();
  forEach(castArray<THREE.Material>(child.material), disposeMaterial);
};

const disposeGroup = (group: THREE.Group) => {
  forEach(group.children, disposeMeshChild);
  group.clear();
};

/** Swaps the bamboo chutes for the ones the arrows ask for (old tubes are disposed). */
export function rebuildChutes(rig: MillRig, arrows: FunctionBasicsArrow[]) {
  disposeGroup(rig.chuteGroup);
  const createChuteForArrow = ({ from, to }: FunctionBasicsArrow): ChuteRig[] => {
    const sack = find(rig.sacks, { id: from });
    const basket = find(rig.baskets, { id: to });
    if (!sack || !basket) return [];
    const curve = chuteCurve(sack.rest, basket.position);
    const material = new THREE.MeshStandardMaterial({ color: MILL_COLORS.bamboo, roughness: 0.5, emissive: 0x000000 });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.055, 10, false), material);
    tube.castShadow = true;
    rig.chuteGroup.add(tube);
    return [{ from, to, curve, material }];
  };
  rig.chutes = flatMap(arrows, createChuteForArrow);
  rig.chuteSignature = chuteSignatureOf(arrows);
}
