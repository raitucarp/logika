import * as THREE from "three";
import { flatMap, map, range } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeLighthouse } from "./lighthouse";
import type { Plan } from "./plan-types";

/**
 * Pulau Lengkuas at night (site frame, never framed by the camera): the
 * dark sea, granite boulders standing in pairs at the answer line (the
 * rocks a misled boat runs onto) and along the outer channels, the white
 * sand island at the back with the lighthouse and casuarinas, and the
 * jetty under the watch desk where Pak Darwis keeps the book.
 */

const GRANITE = ["#8f8a82", "#a7a096", "#b9a597"];
const SAND = "#e6dcc2";
const PLANK = "#8a6240";

const createMaterial = (color: string) => makeRisoMaterial({ color, halftone: 0.45, roughness: 0.95 });

/** Rounded granite boulders sharing one geometry, three tones. */
function makeBoulders(spots: [number, number, number, number][]) {
  const geometry = new THREE.DodecahedronGeometry(0.5, 1);
  const materials = map(GRANITE, createMaterial);
  const createMesh = ([x, z, boulderSize, tone]: [number, number, number, number]) => {
    const mesh = shadowed(new THREE.Mesh(geometry, materials[tone % materials.length]));
    mesh.position.set(x, boulderSize * 0.18, z);
    mesh.scale.set(boulderSize * 1.15, boulderSize * 0.8, boulderSize);
    mesh.rotation.y = x * 1.7 + z;
    return mesh;
  };
  return map(spots, createMesh);
}

export function buildScenery(plan: Plan, palette: GamePalette, lanes: number) {
  const { night, nila, sage, clay, paperDeep } = palette;
  const group = new THREE.Group();
  const { half, laneSpacing, approach, deskAt, desk, ui } = plan;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), makeWaterMaterial(night, nila, 1));
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -0.06, 0);
  const createLineRock = (index: number): [number, number, number, number] => [
    (index - lanes / 2) * laneSpacing,
    -0.55,
    0.62,
    index,
  ];

  // Rocks at the answer line, between and beside the channels; more along the outer edges and round the island.
  const lineRocks = map(range(lanes + 1), createLineRock);
  const createEdge = (side: number): [number, number, number, number][] => [
    [side * (half + 0.45), approach * 0.45, 0.8, 1],
    [side * (half + 0.7), approach + 0.2, 1.0, 2],
  ];
  // On wide canvases the desk's jetty takes the right-hand edge.
  const edges = flatMap(plan.shape === "wide" ? [-1] : [-1, 1], createEdge);
  const placeIslandRock = (index: number): [number, number, number, number] => [
    -half - 0.6 + index * ((2 * half + 1.2) / 6),
    -1.45 - (index % 2) * 0.35,
    1.1 + (index % 3) * 0.25,
    index,
  ];
  const island = map(range(7), placeIslandRock);
  const boulders = makeBoulders([...lineRocks, ...edges, ...island]);

  const sand = makeBlock(2 * half + 4.5, 0.2, 3.2, { color: SAND, halftone: 0.3 }, 0.6);
  sand.position.set(0, -0.12, -3.3);
  const light = makeLighthouse(palette);
  light.group.position.set(-Math.min(half * 0.4, 1.2), 0.08, -3.1);
  const createTree = ([x, z, treeHeight]: number[]) => {
    const tree = makeTree(sage, clay, treeHeight);
    tree.position.set(x, 0, z);
    return tree;
  };
  const trees = map(
    [
      [half * 0.5 + 0.6, -3.6, 1.5],
      [half * 0.5 + 1.5, -3.0, 1.2],
      [-half - 1.4, -3.4, 1.4],
    ],
    createTree
  );

  // The jetty under the desk and Pak Darwis beside it.
  const deskWidth = desk.width * ui;
  const jetty = makeBlock(
    deskWidth + 0.9,
    0.16,
    1.3,
    { color: PLANK, halftone: 0.35, hasGrid: true, gridColor: "#5b3a22" },
    0.05
  );
  jetty.position.set(deskAt.x, -0.08, deskAt.z + 0.2);
  const darwis = makeFigure(nila, paperDeep);
  darwis.position.set(deskAt.x - deskWidth / 2 - 0.25, 0.08, deskAt.z + 0.45);

  group.add(sea, ...boulders, sand, light.group, ...trees, jetty, darwis);
  const tick = (deltaSeconds: number, elapsed: number, isAiming: boolean) => {
    light.tick(deltaSeconds, elapsed, isAiming);
    darwis.rotation.y = 0.4 + Math.sin(elapsed * 0.6) * 0.3;
  };
  return { group, light, tick };
}

export type Scenery = ReturnType<typeof buildScenery>;
