import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { GraphHarbor } from "@/data/schema/graphs-lab";
import { makeNamePlate, makeSea } from "./graph-island-scene-helpers";

const RING = 2.3;
export const ISLAND_RADIUS = 0.5;
const HILL_COLORS = [0x3c8d4f, 0x2f7a5f, 0x5a8f3a, 0x46835a, 0x6b8f3a];
const FLAG_COLORS = [0xd9543a, 0x1f8f8a, 0xe0a930, 0x6b5bb5, 0xc2478a];

/** One harbour island: what the pointer can hit, and the halo that shows hover / pick. */
export interface IslandRig {
  readonly id: string;
  readonly anchor: THREE.Vector3;
  readonly hits: THREE.Mesh[];
  readonly halo: THREE.Mesh;
  readonly haloMaterial: THREE.MeshBasicMaterial;
}

/** Same ring rule as the 2D map: clockwise from the back-left. */
export const islandAnchor = (index: number, count: number) => {
  const angle = -Math.PI / 2 - Math.PI / count + (index * 2 * Math.PI) / count;
  return new THREE.Vector3(Math.cos(angle) * RING, 0, Math.sin(angle) * RING);
};

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x0d2a3a, 1.0));
  const sun = new THREE.DirectionalLight(0xffdcae, 1.8);
  sun.position.set(5, 7, 3);
  const rim = new THREE.DirectionalLight(0x8fd8f0, 0.5);
  rim.position.set(-4, 3, -5);
  scene.add(sun, rim);
}

const setPartCastShadow = (part: THREE.Object3D) => {
  part.castShadow = true;
};

/** A spice island: sandy shore, green hill, a clove tree, a jetty and a harbour flag. */
function makeIsland(index: number) {
  const group = new THREE.Group();
  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(ISLAND_RADIUS * 0.85, ISLAND_RADIUS, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: 0xe8d29a, roughness: 0.9 })
  );
  sand.position.y = 0.05;
  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(ISLAND_RADIUS * 0.7, 20, 14),
    new THREE.MeshStandardMaterial({ color: HILL_COLORS[index % HILL_COLORS.length], roughness: 0.75 })
  );
  hill.scale.set(1, 0.55, 1);
  hill.position.y = 0.12;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.03, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f })
  );
  trunk.position.set(0.12, 0.42, -0.05);
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x2c6e3b, roughness: 0.8 })
  );
  crown.position.set(0.12, 0.58, -0.05);
  const jetty = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.03, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.7 })
  );
  jetty.position.set(0, 0.06, ISLAND_RADIUS + 0.08);
  jetty.rotation.y = Math.PI / 2;
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6),
    new THREE.MeshStandardMaterial({ color: 0xd8b878 })
  );
  pole.position.set(-0.18, 0.38, 0.1);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.1),
    new THREE.MeshStandardMaterial({ color: FLAG_COLORS[index % FLAG_COLORS.length], side: THREE.DoubleSide })
  );
  flag.position.set(-0.1, 0.53, 0.1);
  group.add(sand, hill, trunk, crown, jetty, pole, flag);
  forEach(group.children, setPartCastShadow);
  return { group, hits: [sand, hill] };
}

/** Builds sea and islands; returns one rig per harbour in V. */
export function buildIslands(scene: THREE.Scene, root: THREE.Group, harbors: GraphHarbor[]): IslandRig[] {
  addLights(scene);
  root.add(makeSea());
  const createBuildIsland = ({ id, name }: GraphHarbor, index: number) => {
    const anchor = islandAnchor(index, harbors.length);
    const { group, hits } = makeIsland(index);
    group.position.copy(anchor);
    const setHarborId = ({
      userData,
    }:
      | THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>
      | THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>) => {
      userData.harborId = id;
    };
    forEach(hits, setHarborId);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const halo = new THREE.Mesh(new THREE.RingGeometry(ISLAND_RADIUS + 0.06, ISLAND_RADIUS + 0.16, 40), haloMaterial);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(anchor.x, 0.012, anchor.z);
    const plate = makeNamePlate(`${id} · ${name}`);
    plate.position.set(anchor.x, 0.95, anchor.z);
    root.add(group, halo, plate);
    return { id, anchor, hits, halo, haloMaterial };
  };
  return map(harbors, createBuildIsland);
}
