import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { WOOD, WOOD_LIGHT } from "./pieces";
import type { Plan } from "./plan-types";
import { makeJukung, makeWheel } from "./scenery-helpers";

/**
 * The mill on the Martapura by Lok Baintan (site frame, never framed by the
 * camera): the plank floor, the loft on its posts, the water wheel turning
 * in the river, jukung bringing sacks and fruit to the floating market,
 * Julak Aluh by the wheel, Utuh on the loft and Acil Galuh in her jukung,
 * and nipah palms on the far bank.
 */

const DECK = "#c8a476";

function post(height: number) {
  const mesh = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, height, 7), makeRisoMaterial({ color: WOOD }))
  );
  mesh.position.y = height / 2;
  return mesh;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(plan: Plan, palette: GamePalette) {
  const { nila, paper, soga, gold, clay, sage } = palette;
  const { mill, half } = plan;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = plan.deck;
  const { loft: loftY, rowZ } = mill;
  const deck = makeBlock(x1 - x0, 0.3, z1 - z0, { color: DECK, halftone: 0.35, hasGrid: true, gridColor: WOOD }, 0.1);
  deck.position.set((x0 + x1) / 2, -0.3, (z0 + z1) / 2);
  const loftWidth = half * 2 + 0.5;
  const loft = makeBlock(loftWidth, 0.14, 1.25, { color: WOOD_LIGHT, halftone: 0.35 }, 0.05);
  loft.position.set(0, loftY - 0.14, -rowZ);
  const createMesh = (side: number) => {
    const mesh = post(loftY);
    mesh.position.x = (side * loftWidth) / 2 - side * 0.15;
    mesh.position.z = -rowZ + 0.5;
    return mesh;
  };
  const posts = map([-1, 1], createMesh);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), makeWaterMaterial(nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set((x0 + x1) / 2, -0.5, z0 - 12);
  const wheel = makeWheel(palette);
  wheel.group.position.set(x0 - 0.2, 0.42, -rowZ - 0.2);
  const boats = [
    makeJukung(palette, "sacks"),
    makeJukung(palette, ["mangga", "rambutan", "manggis"]),
    makeJukung(palette, ["belimbing", "kunyit", "pala"]),
  ];
  const spots = [
    [-half * 0.3, z0 - 1.1],
    [x1 - 1.4, z0 - 2.6],
    [x0 + 1.2, z0 - 3.4],
  ];
  const setPosition = ({ position }: THREE.Group, index: number) =>
    position.set(spots[index][0], -0.5, spots[index][1]);
  boats.forEach(setPosition);
  const julak = makeFigure(nila, paper);
  julak.position.set(x0 + 0.45, 0, -rowZ + 0.9);
  const utuh = makeFigure(soga, gold);
  utuh.scale.setScalar(0.8);
  utuh.position.set(half + 0.05, loftY, -rowZ - 0.35);
  const acil = makeFigure(clay, gold);
  acil.position.set(0.3, 0.05, 0);
  boats[0].add(acil);
  const createPalm = ([x, z, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.set(x, -0.5, z);
    return tree;
  };
  const palms = map(
    [
      [x0 - 1.6, z0 - 5.5, 1.7],
      [x1 + 1.2, z0 - 6.5, 1.5],
      [(x0 + x1) / 2, z0 - 7.5, 1.9],
    ],
    createPalm
  );
  group.add(deck, loft, ...posts, water, wheel.group, ...boats, julak, utuh, ...palms);
  group.traverse(setNoFrame);
  const life = { speed: 0.6 };

  const tick = (deltaSeconds: number, elapsed: number) => {
    wheel.spin.rotation.z -= deltaSeconds * life.speed;
    const rockBoat = ({ position, rotation }: THREE.Group, index: number) => {
      position.y = -0.5 + Math.sin(elapsed * 1.2 + index) * 0.04;
      rotation.z = Math.sin(elapsed * 0.9 + index * 2) * 0.03;
    };
    boats.forEach(rockBoat);
    boats[0].position.x = spots[0][0] + Math.sin(elapsed * 0.2) * 0.8;
    utuh.rotation.y = Math.sin(elapsed * 0.9) * 0.5;
    julak.rotation.y = 0.5 + Math.sin(elapsed * 0.6) * 0.2;
  };
  /** The wheel turns faster while the mill runs. */
  const setSpeed = (speed: number) => (life.speed = speed);
  return { group, tick, setSpeed };
}
