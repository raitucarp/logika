import * as THREE from "three";
import { flatMap, forEach, map, times } from "lodash-es";
import { addAll } from "@/lib/three-add";
import {
  RAFT,
  createRiverMaterials,
  crateSpot,
  floatSpot,
  makeCrate,
  makeFloat,
  mesh,
  type RiverMaterials,
} from "./arithmetization-river-props";
import { makeIlirRaft, makeUluRaft, type RaftBody, type RaftKey } from "./arithmetization-river-rafts";
import { makeTag } from "./integer-hall-tag";

/** Where each raft is moored, and the gauge post between them. */
export const RAFT_X: Record<RaftKey, number> = { ulu: -1.15, ilir: 1.15 };
const FRONT_Z = RAFT.depth / 2 + 0.12;

export interface RaftRig extends RaftBody {
  readonly crates: THREE.Group[];
  readonly floats: THREE.Group[];
  readonly tag: THREE.Sprite;
}

export interface RiverRig {
  readonly rafts: RaftRig[];
  readonly line: THREE.Mesh;
  readonly gaugeTag: THREE.Sprite;
  readonly labels: THREE.Sprite[];
  readonly bounds: THREE.Box3;
  /** The rafts' current sink, eased toward the load. */
  sink: number;
}

const TAG_BACKGROUND = { ulu: "#b5482f", ilir: "#2f6f5f", gauge: "#8a6a10" };

/** The scenery (not interactive): light, the brown-green river, the far bank of Seberang Ilir, and the Ampera bridge. */
function addRiver(scene: THREE.Scene, root: THREE.Group, materials: RiverMaterials) {
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x7a6a4a, 1.7));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.7);
  sun.position.set(2.5, 5, 4);
  scene.add(sun);
  const water = mesh(new THREE.PlaneGeometry(12, 8), materials.water, 0, 0, -0.6);
  water.rotation.x = -Math.PI / 2;
  const bank = mesh(new THREE.BoxGeometry(12, 0.3, 1.2), materials.bank, 0, 0.05, -3.4);
  const grass = mesh(new THREE.BoxGeometry(12, 0.06, 1.1), materials.grass, 0, 0.22, -3.45);
  const createTower = (x: number) => [
    mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), materials.bridge, x, 0.8, -2.7),
    mesh(new THREE.BoxGeometry(0.5, 0.08, 0.2), materials.bridge, x, 1.55, -2.7),
  ];
  const towers = flatMap([-1.4, 1.4], createTower);
  const deck = mesh(new THREE.BoxGeometry(6.4, 0.1, 0.4), materials.bridge, 0, 0.7, -2.7);
  addAll(root, water, bank, grass, ...towers, deck);
}

/** The gauge post between the rafts: a dark pole with a white mark for every unit of load. */
function makeGauge(materials: RiverMaterials) {
  const group = new THREE.Group();
  const createLoadMark = (load: number) =>
    mesh(new THREE.BoxGeometry(0.1, 0.008, 0.02), materials.sack, 0, RAFT.deck - load * RAFT.sink, 0.035);
  const marks = map([-4, -2, 0, 2, 4, 6], createLoadMark);
  return addAll(group, mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 10), materials.post, 0, 0.25, 0), ...marks);
}

/** One raft with its pools of crates and floats (hidden until loaded) and its record tag in front of it. */
function rigRaft(root: THREE.Group, body: RaftBody, materials: RiverMaterials, max: number): RaftRig {
  body.group.position.x = RAFT_X[body.key];
  const createCrate = (index: number) => {
    const group = makeCrate(materials);
    group.position.copy(crateSpot(index));
    group.scale.setScalar(0.001);
    return group;
  };
  const crates = times(max, createCrate);
  const createGroup = (index: number) => {
    const group = makeFloat(materials);
    group.position.copy(floatSpot(index));
    group.scale.setScalar(0.001);
    return group;
  };
  const floats = times(max, createGroup);
  addAll(body.group, ...crates, ...floats);
  const tag = makeTag(" ", TAG_BACKGROUND[body.key]);
  tag.position.set(RAFT_X[body.key], -0.05, FRONT_Z + 0.25);
  addAll(root, body.group, tag);
  return { ...body, crates, floats, tag };
}

/**
 * Builds the Musi stage: Tukang Ulu's bamboo raft on the left and Tukang Ilir's timber-log raft on the right, the gauge
 * post between them, a gold line across both decks that shows they ride level, and the three tags.
 */
export function buildRiverScene(scene: THREE.Scene, root: THREE.Group, max: number): RiverRig {
  const materials = createRiverMaterials();
  addRiver(scene, root, materials);
  const rafts = [
    rigRaft(root, makeUluRaft(materials), materials, max),
    rigRaft(root, makeIlirRaft(materials), materials, max),
  ];
  const gauge = makeGauge(materials);
  gauge.position.set(0, 0, FRONT_Z - 0.1);
  const line = mesh(
    new THREE.BoxGeometry(RAFT_X.ilir - RAFT_X.ulu + RAFT.width, 0.014, 0.014),
    materials.line,
    0,
    RAFT.deck,
    FRONT_Z - 0.1
  );
  const gaugeTag = makeTag(" ", TAG_BACKGROUND.gauge);
  gaugeTag.position.set(0, 0.95, FRONT_Z - 0.1);
  addAll(root, gauge, line, gaugeTag);

  const labels = [...map(rafts, "tag"), gaugeTag];
  const edge = RAFT_X.ilir + RAFT.width / 2 + 0.2;
  const bounds = new THREE.Box3(new THREE.Vector3(-edge, -0.2, -0.75), new THREE.Vector3(edge, 1.05, FRONT_Z + 0.3));
  const expandByLabel = ({ position }: THREE.Sprite) => bounds.expandByPoint(position);
  forEach(labels, expandByLabel);
  return { rafts, line, gaugeTag, labels, bounds, sink: 0 };
}
