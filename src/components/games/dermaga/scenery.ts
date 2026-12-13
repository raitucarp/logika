import * as THREE from "three";
import { times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { LANE_END, LANE_START, LANE_Z } from "./layout";

const DECK = { x0: -0.8, x1: 11.2, z0: 1.2, strips: 5, strip: 0.54 };

const placeInstances = (mesh: THREE.InstancedMesh, positions: [number, number, number][]) => {
  const dummy = new THREE.Object3D();
  positions.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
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
  const geo = new THREE.BoxGeometry(width, 0.1, DECK.strip - 0.05);
  const tones = [palette.clay, "#b86c40", "#d08a5a"];
  times(DECK.strips, (i) => {
    const plank = shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color: tones[i % 3], halftone: 0.36 })), false, true);
    plank.position.set(DECK.x0 + width / 2, -0.05, DECK.z0 + DECK.strip * (i + 0.5));
    group.add(plank);
  });
  const ramp = makeBlock(1.25, 0.08, 1.05, { color: tones[1], halftone: 0.3 }, 0.03);
  ramp.position.set(DECK.x0 - 0.6, -0.12, LANE_Z);
  ramp.rotation.z = 0.12;
  const posts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.1, 0.12, 1.3, 8),
    makeRisoMaterial({ color: "#6b4a32", halftone: 0.4 }),
    9
  );
  const front = DECK.z0 + DECK.strip * DECK.strips;
  placeInstances(posts, times(9, (i) => [DECK.x0 + 0.2 + i * 1.45, -0.6, front - 0.08] as [number, number, number]));
  group.add(ramp, posts);
  return group;
}

/** Conveyor: two rails and a row of rollers that carry the crates. */
function makeBelt(palette: GamePalette) {
  const group = new THREE.Group();
  const length = LANE_END - LANE_START + 0.5;
  const railGeo = new THREE.BoxGeometry(length, 0.12, 0.08);
  [-0.56, 0.56].forEach((dz) => {
    const rail = shadowed(new THREE.Mesh(railGeo, makeRisoMaterial({ color: palette.inkSoft, halftone: 0.2 })));
    rail.position.set(LANE_START + length / 2 - 0.25, 0.06, LANE_Z + dz);
    group.add(rail);
  });
  const rollerGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.04, 10);
  rollerGeo.rotateX(Math.PI / 2);
  const count = 16;
  const rollers = new THREE.InstancedMesh(rollerGeo, makeRisoMaterial({ color: "#9aa3a8", metalness: 0.4, roughness: 0.5 }), count);
  placeInstances(rollers, times(count, (i) => [LANE_START + (i * length) / count, 0.06, LANE_Z] as [number, number, number]));
  // Red paint where the belt ends: crates past it drop into the sea.
  const edge = makeBlock(0.22, 0.02, 1.1, { color: palette.soga, halftone: 0.3 }, 0.02);
  edge.position.set(LANE_END + 0.1, 0, LANE_Z);
  group.add(rollers, edge);
  return group;
}

/** Quay with its curb, plus the palms and rocks (`extras`, dropped in portrait). */
function makeShore(palette: GamePalette) {
  const group = new THREE.Group();
  const extras = new THREE.Group();
  const quay = makeBlock(13.8, 0.9, 6.2, { color: palette.paperDeep, halftone: 0.26, grid: true }, 0.16);
  quay.position.set(5.4, -0.99, -1.95);
  const curb = makeBlock(13.8, 0.12, 0.22, { color: "#cdbfa4", halftone: 0.3 }, 0.04);
  curb.position.set(5.4, -0.04, 1.05);
  const trees: [number, number, number][] = [
    [-0.6, -3.4, 1.3], [1.6, -4.2, 1.7], [3.9, -3.3, 1.2], [6.3, -4.1, 1.6], [8.6, -3.4, 1.4], [10.9, -4.0, 1.8], [12.0, -2.6, 1.1],
  ];
  trees.forEach(([x, z, h]) => {
    const tree = makeTree(palette.sage, "#7a5236", h);
    tree.position.set(x, 0, z);
    extras.add(tree);
  });
  const rockGeo = new THREE.DodecahedronGeometry(0.4, 0);
  const rocks: [number, number, number][] = [[-3.4, 6.2, 1], [1.2, 6.8, 0.7], [-4.6, 0.8, 0.8]];
  rocks.forEach(([x, z, s]) => {
    const rock = shadowed(new THREE.Mesh(rockGeo, makeRisoMaterial({ color: "#8d8a80", halftone: 0.5 })));
    rock.position.set(x, -0.3, z);
    rock.scale.setScalar(s);
    rock.rotation.set(x, z, 0);
    extras.add(rock);
  });
  group.add(quay, curb);
  return { shore: group, extras };
}

/**
 * Static harbour diorama: sea, quay with palms, plank deck on posts, and the
 * conveyor belt. The parts come back separately so the portrait layout can
 * move the quay and the pier (deck plus belt) and drop the palms.
 */
export function buildScenery(palette: GamePalette) {
  const group = new THREE.Group();
  const { shore, extras } = makeShore(palette);
  const pier = new THREE.Group();
  pier.add(makeDeck(palette), makeBelt(palette));
  group.add(makeWater(palette), shore, extras, pier);
  return { group, shore, extras, pier };
}
