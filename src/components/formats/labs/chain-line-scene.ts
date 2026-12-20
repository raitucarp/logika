import * as THREE from "three";
import { forEach, fromPairs, map, range } from "lodash-es";
import type { ChainLineState, ChainLineStation } from "@/data/schema/chains-lab";
import { buildStation, createLineMaterials, type LineMaterials } from "./chain-line-stations";

type Index = 0 | 1 | 2 | 3;

/** x of the three station slots along the deck, and of the start shelf and the serving bowl. */
export const SLOT_X = [-1.45, 0, 1.45];
export const START_X = -2.55;
export const END_X = 2.55;
export const DECK_Y = 0;

export interface StationRig {
  readonly id: string;
  readonly group: THREE.Group;
  readonly tool: THREE.Group;
  readonly hit: THREE.Mesh;
  readonly ring: THREE.Mesh;
  /** Eased slot index (for sliding when the order changes). */
  slot: number;
}

export interface LineRig {
  readonly stations: StationRig[];
  readonly lump: THREE.Mesh;
  readonly lumpMaterial: THREE.MeshStandardMaterial;
  readonly colors: Record<string, THREE.Color>;
  readonly water: THREE.Mesh;
  /** Elapsed time when the current run started (−1: not running yet). */
  runAt: number;
  lastRun: number;
  /** The order the lump last set out with; a new order sends it back to the shelf. */
  orderKey: string;
}

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  return mesh;
};

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xdff4ff, 0x2a3a2a, 0.9));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.6);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
}

/** Lake Sentani: still water, green hills behind, and a stilt deck of planks on posts with a rail at the back. */
function addLakeAndDeck(root: THREE.Group, materials: LineMaterials) {
  const water = mesh(new THREE.PlaneGeometry(14, 8), materials.water, 0, -0.55, -0.5);
  water.rotation.x = -Math.PI / 2;
  const hillMaterial = new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 0.95 });
  const createHill = (x: number, index: Index) =>
    mesh(new THREE.ConeGeometry(1.6 + (index % 2) * 0.5, 1.4 + (index % 2) * 0.6, 7), hillMaterial, x, 0.05, -4.2);
  root.add(water, ...map([-4.2, -1.6, 1.4, 4.4], createHill));
  root.add(mesh(new THREE.BoxGeometry(6.2, 0.08, 1.5), materials.wood, 0, DECK_Y - 0.04, 0));
  const addPostPair = (index: number) => {
    const addDeckPost = (z: number) =>
      root.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), materials.bark, index * 0.95, -0.34, z));
    return forEach([-0.62, 0.62], addDeckPost);
  };
  forEach(range(-3, 4), addPostPair);
  const addRailPost = (index: number) =>
    root.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), materials.wood, index * 0.95, 0.21, -0.7));
  forEach(range(-3, 4), addRailPost);
  const rail = mesh(new THREE.CylinderGeometry(0.022, 0.022, 6.0, 8), materials.wood, 0, 0.42, -0.7);
  rail.rotation.z = Math.PI / 2;
  root.add(rail);
  return water;
}

/** The pith shelf at the start and the clay sempe bowl for the feast at the end. */
function addEnds(root: THREE.Group, materials: LineMaterials) {
  root.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), materials.wood, START_X, 0.03, 0));
  const bowlClay = materials.clay.clone();
  bowlClay.side = THREE.DoubleSide;
  const bowl = mesh(
    new THREE.SphereGeometry(0.24, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    bowlClay,
    END_X,
    0.26,
    0
  );
  root.add(bowl, mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 16), materials.clay, END_X, 0.02, 0));
}

/** One station: its model, a gold ring that shows it is picked, and an invisible box the pointer can hit. */
function stationRig(root: THREE.Group, materials: LineMaterials, station: ChainLineStation, slot: number): StationRig {
  const { group, tool } = buildStation(station.prop, materials);
  tool.userData.restY = tool.position.y;
  const hit = mesh(new THREE.BoxGeometry(1.15, 1.0, 1.0), new THREE.MeshBasicMaterial({ visible: false }), 0, 0.5, 0);
  hit.userData.key = station.id;
  const ring = mesh(
    new THREE.TorusGeometry(0.62, 0.025, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xe6be5c, emissive: 0x8a6a10, emissiveIntensity: 0.8 }),
    0,
    0.02,
    0
  );
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  group.add(hit, ring);
  group.position.set(SLOT_X[slot] ?? 0, DECK_Y, 0);
  root.add(group);
  return { id: station.id, group, tool, hit, ring, slot };
}

/** Builds the stilt deck over the lake, the stations in their first order, and the lump of sago. */
export function buildLineScene(
  scene: THREE.Scene,
  root: THREE.Group,
  stations: ChainLineStation[],
  states: ChainLineState[],
  order: string[]
): LineRig {
  const materials = createLineMaterials();
  addLights(scene);
  const water = addLakeAndDeck(root, materials);
  addEnds(root, materials);
  const createRig = (station: ChainLineStation) =>
    stationRig(root, materials, station, Math.max(0, order.indexOf(station.id)));
  const rigs = map(stations, createRig);
  const lumpMaterial = new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 0.55 });
  const lump = mesh(new THREE.SphereGeometry(0.14, 20, 14), lumpMaterial, START_X, 0.2, 0);
  lump.scale.set(1.2, 0.85, 1);
  root.add(lump);
  const createColor = ({ id, color }: ChainLineState): [string, THREE.Color] => [id, new THREE.Color(color)];
  const colors = fromPairs(map(states, createColor));
  return { stations: rigs, lump, lumpMaterial, colors, water, runAt: -1, lastRun: 0, orderKey: order.join(",") };
}
