import * as THREE from "three";
import { forEach, map, times } from "lodash-es";
import { makeLabelSprite } from "./three-label";

const stone = () => new THREE.MeshStandardMaterial({ color: 0x7d7264, roughness: 0.95 });
const thatch = () => new THREE.MeshStandardMaterial({ color: 0x9c7b45, roughness: 1 });
const darkWood = () => new THREE.MeshStandardMaterial({ color: 0x5a3b22, roughness: 0.7 });

const at = <Value extends THREE.Object3D>(object: Value, x: number, y: number, z: number) => {
  object.position.set(x, y, z);
  return object;
};

const createStep = (index: number) =>
  at(
    new THREE.Mesh(new THREE.CylinderGeometry(3.55 + index * 0.25, 3.6 + index * 0.25, 0.2, 56), stone()),
    0,
    -0.2 - index * 0.18,
    0
  );

/** The plaza on the slope of Inerie: a stone-paved disc, a cobbled ring path and stone terraces stepping down. */
export function makeTerracedPlaza() {
  const group = new THREE.Group();
  const top = at(
    new THREE.Mesh(
      new THREE.CylinderGeometry(3.3, 3.3, 0.2, 56),
      new THREE.MeshStandardMaterial({ color: 0x8c7a5e, roughness: 0.95 })
    ),
    0,
    -0.1,
    0
  );
  const path = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.75, 64),
    new THREE.MeshStandardMaterial({ color: 0x6f6456, roughness: 1 })
  );
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.004;
  const steps = times(2, createStep);
  const grass = at(
    new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.3, 0.12, 56),
      new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.9 })
    ),
    0,
    -0.52,
    0
  );
  group.add(top, path, ...steps, grass);
  return group;
}

/**
 * A Ngada sa'o: a stone footing, dark plank walls banded with the woe's ikat (and a cloth at the door, which
 * faces the plaza), a tall steep thatch roof and a small carved finial on top.
 */
export function makeNgadaHouse(id: string, hex: string) {
  const group = new THREE.Group();
  const ikat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.6, emissive: hex, emissiveIntensity: 0 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xf0a43a, emissiveIntensity: 0.2 });
  const footing = at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.4), stone()), 0, 0.04, 0);
  const walls = at(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.3), darkWood()), 0, 0.18, 0);
  const band = at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.32), ikat), 0, 0.25, 0);
  const cloth = at(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.012), ikat), 0, 0.17, 0.158);
  const roof = at(new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.66, 4), thatch()), 0, 0.6, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.82);
  const finial = at(new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), lamp), 0, 0.98, 0);
  const tag = makeLabelSprite(id, "#1e293b", "#ffffff");
  tag.scale.set(0.42, 0.21, 1);
  tag.position.y = 1.2;
  const setHouseId = ({
    userData,
  }:
    | THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>
    | THREE.Mesh<THREE.ConeGeometry, THREE.MeshStandardMaterial>) => {
    userData.houseId = id;
  };
  forEach([walls, roof, finial, band], setHouseId);
  group.add(footing, walls, band, cloth, roof, finial, tag);
  return { group, ikat, lamp, hits: [walls, roof, finial, band] };
}

const createFork = (side: number) => {
  const mesh = at(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 6), darkWood()), side * 0.03, 0.54, 0);
  mesh.rotation.z = -side * 0.5;
  return mesh;
};

/** A woe's ngadhu (carved post under a thatch parasol, bound with the woe's rope) beside its little bhaga. */
export function makeNgadhu(hex: string) {
  const group = new THREE.Group();
  const post = at(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 10), darkWood()), 0, 0.25, 0);
  const forks = map([-1, 1], createFork);
  const parasol = at(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 14), thatch()), 0, 0.68, 0);
  const rope = new THREE.Mesh(
    new THREE.TorusGeometry(0.045, 0.014, 8, 20),
    new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 })
  );
  rope.rotation.x = Math.PI / 2;
  rope.position.y = 0.3;
  const bhaga = new THREE.Group();
  bhaga.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.1), darkWood()), 0, 0.04, 0));
  const bhagaRoof = at(new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 4), thatch()), 0, 0.16, 0);
  bhagaRoof.rotation.y = Math.PI / 4;
  bhaga.add(bhagaRoof);
  bhaga.position.set(0.17, 0, 0.05);
  group.add(post, ...forks, parasol, rope, bhaga);
  return group;
}
