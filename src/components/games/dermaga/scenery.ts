import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { LANE_END, LANE_START, LANE_Z } from "./layout";

const DECK = { x0: -0.8, x1: 11.2, z0: 1.2, strips: 5, strip: 0.54 };

const placeInstances = (mesh: THREE.InstancedMesh, positions: [number, number, number][]) => {
  const dummy = new THREE.Object3D();
  const placeInstance = ([x, y, z]: [number, number, number], index: number) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  };
  positions.forEach(placeInstance);
  mesh.instanceMatrix.needsUpdate = true;
  return shadowed(mesh);
};

function makeWater(palette: GamePalette) {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), makeWaterMaterial(palette.nila, palette.water, 1));
  water.rotation.x = -Math.PI / 2;
  water.position.set(4.5, -0.32, 2);
  return water;
}

function makeDeck(palette: GamePalette) {
  const group = new THREE.Group();
  const width = DECK.x1 - DECK.x0;
  const geometry = new THREE.BoxGeometry(width, 0.1, DECK.strip - 0.05);
  const tones = [palette.clay, "#b86c40", "#d08a5a"];
  const addPlank = (index: number) => {
    const plank = shadowed(
      new THREE.Mesh(geometry, makeRisoMaterial({ color: tones[index % 3], halftone: 0.36 })),
      false,
      true
    );
    plank.position.set(DECK.x0 + width / 2, -0.05, DECK.z0 + DECK.strip * (index + 0.5));
    group.add(plank);
  };
  times(DECK.strips, addPlank);
  const ramp = makeBlock(1.25, 0.08, 1.05, { color: tones[1], halftone: 0.3 }, 0.03);
  ramp.position.set(DECK.x0 - 0.6, -0.12, LANE_Z);
  ramp.rotation.z = 0.12;
  const posts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.1, 0.12, 1.3, 8),
    makeRisoMaterial({ color: "#6b4a32", halftone: 0.4 }),
    9
  );
  const front = DECK.z0 + DECK.strip * DECK.strips;
  const toPostPosition = (index: number): [number, number, number] => [
    DECK.x0 + 0.2 + index * 1.45,
    -0.6,
    front - 0.08,
  ];
  placeInstances(posts, times(9, toPostPosition));
  group.add(ramp, posts);
  return group;
}

/** Conveyor: two rails and a row of rollers that carry the crates. */
function makeBelt(palette: GamePalette) {
  const { inkSoft, soga } = palette;
  const group = new THREE.Group();
  const length = LANE_END - LANE_START + 0.5;
  const railGeometry = new THREE.BoxGeometry(length, 0.12, 0.08);
  const addRail = (railOffset: number) => {
    const rail = shadowed(new THREE.Mesh(railGeometry, makeRisoMaterial({ color: inkSoft, halftone: 0.2 })));
    rail.position.set(LANE_START + length / 2 - 0.25, 0.06, LANE_Z + railOffset);
    group.add(rail);
  };
  [-0.56, 0.56].forEach(addRail);
  const rollerGeometry = new THREE.CylinderGeometry(0.06, 0.06, 1.04, 10);
  rollerGeometry.rotateX(Math.PI / 2);
  const count = 16;
  const rollers = new THREE.InstancedMesh(
    rollerGeometry,
    makeRisoMaterial({ color: "#9aa3a8", metalness: 0.4, roughness: 0.5 }),
    count
  );
  const toRollerPosition = (index: number): [number, number, number] => [
    LANE_START + (index * length) / count,
    0.06,
    LANE_Z,
  ];
  placeInstances(rollers, times(count, toRollerPosition));
  // Red paint where the belt ends: crates past it drop into the sea.
  const edge = makeBlock(0.22, 0.02, 1.1, { color: soga, halftone: 0.3 }, 0.02);
  edge.position.set(LANE_END + 0.1, 0, LANE_Z);
  group.add(rollers, edge);
  return group;
}

/** Quay with its curb (stretched under the warehouses and the sign board by the layout). */
function makeShore(palette: GamePalette) {
  const group = new THREE.Group();
  const quay = makeBlock(13.8, 0.9, 6.2, { color: palette.paperDeep, halftone: 0.26, hasGrid: true }, 0.16);
  quay.position.set(5.4, -0.99, -1.95);
  const curb = makeBlock(13.8, 0.12, 0.22, { color: "#cdbfa4", halftone: 0.3 }, 0.04);
  curb.position.set(5.4, -0.04, 1.05);
  group.add(quay, curb);
  return group;
}

/**
 * Static harbour diorama: sea, quay, plank deck on posts, and the conveyor
 * belt. The quay and the pier (deck plus belt) come back separately for the
 * layout to place.
 */
export function buildScenery(palette: GamePalette) {
  const group = new THREE.Group();
  const shore = makeShore(palette);
  const pier = new THREE.Group();
  pier.add(makeDeck(palette), makeBelt(palette));
  group.add(makeWater(palette), shore, pier);
  return { group, shore, pier };
}
