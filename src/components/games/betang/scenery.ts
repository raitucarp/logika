import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeToken, makeTree, makeWaterMaterial } from "../engine";
import type { GamePalette, TokenKind } from "../engine";
import type { Plan } from "./plan";

type Kind =
  | "pala"
  | "cengkih"
  | "kayumanis"
  | "lada"
  | "bunga-lawang"
  | "kunyit"
  | "belimbing"
  | "manggis"
  | "rambutan"
  | "mangga";

/**
 * Around the betang (never framed by the camera): the packed-earth yard,
 * the Kahayan flowing behind the house with jukung on it, forest on the
 * far bank, and in the yard Tambi Ruhui (left of the board, keeper of the
 * roll) and Bue Itak (right of the board, with his own ideas).
 */

const EARTH = "#c9a77a";
const GRASS = "#8fa86a";

const createItem = (kind: Kind, index: number) => {
  const token = makeToken(kind);
  token.position.set(-0.5 + index * 0.45, 0.2, 0);
  return token;
};

function makeJukung(palette: GamePalette, load: TokenKind[]) {
  const { clay, paper } = palette;
  const group = new THREE.Group();
  const hull = makeBlock(1.9, 0.22, 0.5, { color: "#5b3a22", halftone: 0.35 }, 0.2);
  const items = map(load, createItem);
  const rower = makeFigure(clay, paper);
  rower.scale.setScalar(0.7);
  rower.position.set(0.7, 0.12, 0);
  group.add(hull, ...items, rower);
  return group;
}

const setNoFrame = ({ userData }: THREE.Object3D) => (userData.noFrame = true);

export function buildScenery(plan: Plan, palette: GamePalette) {
  const { nila, sage, clay, soga, paper, ink } = palette;
  const { board } = plan;
  const group = new THREE.Group();
  const half = board.width / 2;
  const z = board.z;
  const yard = makeBlock(half * 2 + 16, 0.3, z + 6.5, { color: EARTH, halftone: 0.3 }, 0.1);
  yard.position.set(0, -0.3, (z + 6.5) / 2 - 3.2);
  const verge = makeBlock(half * 2 + 16, 0.25, 1.2, { color: GRASS, halftone: 0.45 }, 0.1);
  verge.position.set(0, -0.27, -3.6);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), makeWaterMaterial(nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.45, -24);
  const boats = [makeJukung(palette, ["pala", "kunyit", "mangga"]), makeJukung(palette, ["rambutan", "manggis"])];
  const spots = [
    [-half * 0.4, -6.5],
    [half * 0.7, -9.5],
  ];
  const setPosition = ({ position }: THREE.Group, index: number) =>
    position.set(spots[index][0], -0.45, spots[index][1]);
  boats.forEach(setPosition);
  const createTree = ([x, z, height]: number[]) => {
    const tree = makeTree(sage, clay, height);
    tree.position.set(x, z < -10 ? -0.45 : 0, z);
    return tree;
  };
  const trees = map(
    [
      [-half - 3.2, -2.2, 1.8],
      [half + 3.4, -1.6, 1.6],
      [-half - 4.6, 1.4, 1.5],
      [half + 4.4, 2.6, 1.9],
      [-half * 0.5, -15, 2.4],
      [half * 0.4, -16, 2.2],
      [half + 1.5, -14, 2.0],
    ],
    createTree
  );
  const tambi = makeFigure(soga, paper);
  tambi.position.set(-half - 0.75, 0, z - 0.2);
  tambi.rotation.y = 0.6;
  const bue = makeFigure(clay, ink);
  bue.position.set(half + 0.75, 0, z - 0.2);
  bue.rotation.y = -0.6;
  const createReed = (index: number) => {
    const block = makeBlock(0.06, 0.5 + (index % 3) * 0.15, 0.06, { color: GRASS, halftone: 0.4 }, 0.01);
    block.position.set(-half - 1.6 + index * 0.25, -0.2, -3.9);
    return block;
  };
  const reeds = times(6, createReed);
  group.add(yard, verge, water, ...boats, ...trees, tambi, bue, ...reeds);
  group.traverse(setNoFrame);

  const tick = (deltaTime: number, elapsed: number) => {
    const rockBoat = ({ position, rotation }: THREE.Group, index: number) => {
      position.y = -0.45 + Math.sin(elapsed * 1.2 + index) * 0.04;
      rotation.z = Math.sin(elapsed * 0.9 + index * 2) * 0.03;
      position.x = spots[index][0] + Math.sin(elapsed * 0.12 + index * 3) * 1.6;
    };
    boats.forEach(rockBoat);
    tambi.rotation.y = 0.6 + Math.sin(elapsed * 0.7) * 0.15;
    bue.rotation.y = -0.6 + Math.sin(elapsed * 0.5 + 1) * 0.25;
  };
  /** Bue Itak bobs when he makes a proposal. */
  const nod = (elapsed: number) => (bue.position.y = Math.abs(Math.sin(elapsed * 8)) * 0.08);
  return { group, tick, nod };
}
