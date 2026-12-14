import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeToken, makeTree, makeWaterMaterial } from "../engine";
import type { GamePalette, TokenKind } from "../engine";
import type { Plan } from "./plan";

/**
 * Around the betang (never framed by the camera): the packed-earth yard,
 * the Kahayan flowing behind the house with jukung on it, forest on the
 * far bank, and in the yard Tambi Ruhui (left of the board, keeper of the
 * roll) and Bue Itak (right of the board, with his own ideas).
 */

const EARTH = "#c9a77a";
const GRASS = "#8fa86a";

function makeJukung(palette: GamePalette, load: TokenKind[]) {
  const group = new THREE.Group();
  const hull = makeBlock(1.9, 0.22, 0.5, { color: "#5b3a22", halftone: 0.35 }, 0.2);
  const items = map(load, (kind, i) => {
    const t = makeToken(kind);
    t.position.set(-0.5 + i * 0.45, 0.2, 0);
    return t;
  });
  const rower = makeFigure(palette.clay, palette.paper);
  rower.scale.setScalar(0.7);
  rower.position.set(0.7, 0.12, 0);
  group.add(hull, ...items, rower);
  return group;
}

export function buildScenery(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const half = plan.board.w / 2;
  const zb = plan.board.z;
  const yard = makeBlock(half * 2 + 16, 0.3, zb + 6.5, { color: EARTH, halftone: 0.3 }, 0.1);
  yard.position.set(0, -0.3, (zb + 6.5) / 2 - 3.2);
  const verge = makeBlock(half * 2 + 16, 0.25, 1.2, { color: GRASS, halftone: 0.45 }, 0.1);
  verge.position.set(0, -0.27, -3.6);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), makeWaterMaterial(palette.nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.45, -24);
  const boats = [makeJukung(palette, ["pala", "kunyit", "mangga"]), makeJukung(palette, ["rambutan", "manggis"])];
  const spots = [
    [-half * 0.4, -6.5],
    [half * 0.7, -9.5],
  ];
  boats.forEach((b, i) => b.position.set(spots[i][0], -0.45, spots[i][1]));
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
    ([x, z, h]) => {
      const t = makeTree(palette.sage, palette.clay, h);
      t.position.set(x, z < -10 ? -0.45 : 0, z);
      return t;
    }
  );
  const tambi = makeFigure(palette.soga, palette.paper);
  tambi.position.set(-half - 0.75, 0, zb - 0.2);
  tambi.rotation.y = 0.6;
  const bue = makeFigure(palette.clay, palette.ink);
  bue.position.set(half + 0.75, 0, zb - 0.2);
  bue.rotation.y = -0.6;
  const reeds = times(6, (i) => {
    const r = makeBlock(0.06, 0.5 + (i % 3) * 0.15, 0.06, { color: GRASS, halftone: 0.4 }, 0.01);
    r.position.set(-half - 1.6 + i * 0.25, -0.2, -3.9);
    return r;
  });
  group.add(yard, verge, water, ...boats, ...trees, tambi, bue, ...reeds);
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (_dt: number, elapsed: number) => {
    boats.forEach((b, i) => {
      b.position.y = -0.45 + Math.sin(elapsed * 1.2 + i) * 0.04;
      b.rotation.z = Math.sin(elapsed * 0.9 + i * 2) * 0.03;
      b.position.x = spots[i][0] + Math.sin(elapsed * 0.12 + i * 3) * 1.6;
    });
    tambi.rotation.y = 0.6 + Math.sin(elapsed * 0.7) * 0.15;
    bue.rotation.y = -0.6 + Math.sin(elapsed * 0.5 + 1) * 0.25;
  };
  /** Bue Itak bobs when he makes a proposal. */
  const nod = (elapsed: number) => (bue.position.y = Math.abs(Math.sin(elapsed * 8)) * 0.08);
  return { group, tick, nod };
}
