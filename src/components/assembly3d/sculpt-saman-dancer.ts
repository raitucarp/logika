import * as THREE from "three";
import { forEach } from "lodash-es";
import { kerawangTexture } from "./sculpt-saman-kerawang";

/** Materials of the Saman figures: kerawang shirt, dark trousers, skin, and the red-gold headband. */
export interface SamanFigureMats {
  readonly shirt: THREE.MeshStandardMaterial;
  readonly cloth: THREE.MeshStandardMaterial;
  readonly skin: THREE.MeshStandardMaterial;
  readonly band: THREE.MeshStandardMaterial;
  readonly gold: THREE.MeshStandardMaterial;
}

export const createSamanFigureMats = (): SamanFigureMats => {
  const tex = kerawangTexture(1);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return {
    shirt: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0x1c1814, roughness: 0.85 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xb07a52, roughness: 0.6 }),
    band: new THREE.MeshStandardMaterial({ color: 0xc8352b, roughness: 0.5 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe6be5c, roughness: 0.3, metalness: 0.6 }),
  };
};

export interface SamanDancer {
  readonly group: THREE.Group;
  /** Upper body, pivoting at the hip: sway it with `rotation.z`, bow it with `rotation.x`. */
  readonly torso: THREE.Group;
  /** The shirt mesh, used as the click target. */
  readonly hit: THREE.Mesh;
}

const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
};

const UP = new THREE.Vector3(0, 1, 0);

/** A cylinder from one point to another (an arm segment). */
function limb(from: THREE.Vector3, to: THREE.Vector3, radius: number, mat: THREE.Material) {
  const dir = to.clone().sub(from);
  const m = mesh(new THREE.CylinderGeometry(radius, radius * 0.88, dir.length(), 10), mat, 0, 0, 0);
  m.position.copy(from.clone().add(to).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  return m;
}

/** Two arms bent forward so the palms meet before the chest, as in the clapping of the Saman. */
function addArms(torso: THREE.Group, mats: SamanFigureMats) {
  const { shirt, skin } = mats;
  forEach([-1, 1], (side) => {
    const shoulder = new THREE.Vector3(side * 0.12, 0.3, 0);
    const elbow = new THREE.Vector3(side * 0.15, 0.17, 0.1);
    const palm = new THREE.Vector3(side * 0.025, 0.25, 0.2);
    torso.add(limb(shoulder, elbow, 0.034, shirt), limb(elbow, palm, 0.03, shirt));
    torso.add(mesh(new THREE.SphereGeometry(0.032, 10, 8), skin, palm.x, palm.y, palm.z));
  });
}

/** The head with the red "bulang teleng" headband, its gold rim, and a short tail cloth at the back. */
function addHead(torso: THREE.Group, mats: SamanFigureMats) {
  const { skin, band: bandMat, gold } = mats;
  const neck = mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 10), skin, 0, 0.36, 0);
  const head = mesh(new THREE.SphereGeometry(0.085, 18, 14), skin, 0, 0.44, 0);
  const band = mesh(new THREE.CylinderGeometry(0.093, 0.09, 0.05, 20), bandMat, 0, 0.48, 0);
  const rim = mesh(new THREE.TorusGeometry(0.093, 0.008, 6, 24), gold, 0, 0.505, 0);
  rim.rotation.x = Math.PI / 2;
  const tail = mesh(new THREE.BoxGeometry(0.05, 0.12, 0.012), bandMat, 0, 0.41, -0.09);
  tail.rotation.x = 0.25;
  torso.add(neck, head, band, rim, tail);
}

/** A kneeling Saman dancer about 0.62 high, facing +z; the hip pivot sits at y = 0.12. */
export function makeSamanDancer(mats: SamanFigureMats, id = ""): SamanDancer {
  const { cloth, shirt, gold } = mats;
  const group = new THREE.Group();
  const thighs = mesh(new THREE.BoxGeometry(0.26, 0.09, 0.26), cloth, 0, 0.075, 0.04);
  const shins = mesh(new THREE.BoxGeometry(0.26, 0.06, 0.3), cloth, 0, 0.03, -0.06);
  group.add(thighs, shins);

  const torso = new THREE.Group();
  torso.position.y = 0.12;
  const hit = mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.34, 18), shirt, 0, 0.17, 0);
  hit.userData.dancerId = id;
  const sash = mesh(new THREE.CylinderGeometry(0.133, 0.135, 0.04, 18), gold, 0, 0.02, 0);
  torso.add(hit, sash);
  addArms(torso, mats);
  addHead(torso, mats);
  group.add(torso);
  return { group, torso, hit };
}
