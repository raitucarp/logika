import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeToken, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette, TokenKind } from "../engine";
import { makeSack, WOOD, WOOD_LIGHT } from "./pieces";
import type { Plan } from "./plan";

/**
 * The mill on the Martapura by Lok Baintan (site frame, never framed by the
 * camera): the plank floor, the loft on its posts, the water wheel turning
 * in the river, jukung bringing sacks and fruit to the floating market,
 * Julak Aluh by the wheel, Utuh on the loft and Acil Galuh in her jukung,
 * and nipah palms on the far bank.
 */

const DECK = "#c8a476";

function post(height: number) {
  const mesh = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, height, 7), makeRisoMaterial({ color: WOOD })));
  mesh.position.y = height / 2;
  return mesh;
}

/** The water wheel: rim, spokes and paddles, turning about the site z axis. */
function makeWheel(palette: GamePalette) {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  const wood = makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.35 });
  const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 8, 32), wood));
  const hub = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 10), makeRisoMaterial({ color: palette.soga })));
  hub.rotation.x = Math.PI / 2;
  const spokes = times(8, (index) => {
    const holder = new THREE.Group();
    holder.rotation.z = (index * Math.PI) / 4;
    const spoke = makeBlock(0.06, 0.9, 0.06, { color: WOOD, halftone: 0.3 }, 0.02);
    const paddle = makeBlock(0.34, 0.08, 0.36, { color: WOOD, halftone: 0.3 }, 0.02);
    paddle.position.y = 0.92;
    holder.add(spoke, paddle);
    return holder;
  });
  spin.add(rim, hub, ...spokes);
  group.add(spin);
  return { group, spin };
}

/** A jukung (dugout canoe) with a load: sacks of padi or market fruit. */
function makeJukung(palette: GamePalette, load: "sacks" | TokenKind[]) {
  const group = new THREE.Group();
  const hull = makeBlock(1.9, 0.22, 0.5, { color: "#5b3a22", halftone: 0.35 }, 0.2);
  const items =
    load === "sacks"
      ? times(3, (index) => {
          const sack = makeSack(palette);
          sack.position.set(-0.55 + index * 0.5, 0.18, 0);
          sack.scale.setScalar(0.8);
          return sack;
        })
      : map(load, (kind, index) => {
          const token = makeToken(kind);
          token.position.set(-0.5 + index * 0.45, 0.2, 0);
          return token;
        });
  group.add(hull, ...items);
  return group;
}

export function buildScenery(plan: Plan, palette: GamePalette) {
  const { nila, paper, soga, gold, clay, sage } = palette;
  const { mill, half } = plan;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = plan.deck;
  const { loft: loftY, rowZ } = mill;
  const deck = makeBlock(x1 - x0, 0.3, z1 - z0, { color: DECK, halftone: 0.35, hasGrid: true, gridColor: WOOD }, 0.1);
  deck.position.set((x0 + x1) / 2, -0.3, (z0 + z1) / 2);
  const loftW = half * 2 + 0.5;
  const loft = makeBlock(loftW, 0.14, 1.25, { color: WOOD_LIGHT, halftone: 0.35 }, 0.05);
  loft.position.set(0, loftY - 0.14, -rowZ);
  const posts = map([-1, 1], (side) => {
    const mesh = post(loftY);
    mesh.position.x = (side * loftW) / 2 - side * 0.15;
    mesh.position.z = -rowZ + 0.5;
    return mesh;
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), makeWaterMaterial(nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set((x0 + x1) / 2, -0.5, z0 - 12);
  const wheel = makeWheel(palette);
  wheel.group.position.set(x0 - 0.2, 0.42, -rowZ - 0.2);
  const boats = [makeJukung(palette, "sacks"), makeJukung(palette, ["mangga", "rambutan", "manggis"]), makeJukung(palette, ["belimbing", "kunyit", "pala"])];
  const spots = [
    [-half * 0.3, z0 - 1.1],
    [x1 - 1.4, z0 - 2.6],
    [x0 + 1.2, z0 - 3.4],
  ];
  boats.forEach(({ position }, index) => position.set(spots[index][0], -0.5, spots[index][1]));
  const julak = makeFigure(nila, paper);
  julak.position.set(x0 + 0.45, 0, -rowZ + 0.9);
  const utuh = makeFigure(soga, gold);
  utuh.scale.setScalar(0.8);
  utuh.position.set(half + 0.05, loftY, -rowZ - 0.35);
  const acil = makeFigure(clay, gold);
  acil.position.set(0.3, 0.05, 0);
  boats[0].add(acil);
  const palms = map(
    [
      [x0 - 1.6, z0 - 5.5, 1.7],
      [x1 + 1.2, z0 - 6.5, 1.5],
      [(x0 + x1) / 2, z0 - 7.5, 1.9],
    ],
    ([x, z, h]) => {
      const tree = makeTree(sage, clay, h);
      tree.position.set(x, -0.5, z);
      return tree;
    }
  );
  group.add(deck, loft, ...posts, water, wheel.group, ...boats, julak, utuh, ...palms);
  group.traverse(({ userData }) => (userData.noFrame = true));
  const life = { speed: 0.6 };

  const tick = (deltaSeconds: number, elapsed: number) => {
    wheel.spin.rotation.z -= deltaSeconds * life.speed;
    boats.forEach(({ position, rotation }, index) => {
      position.y = -0.5 + Math.sin(elapsed * 1.2 + index) * 0.04;
      rotation.z = Math.sin(elapsed * 0.9 + index * 2) * 0.03;
    });
    boats[0].position.x = spots[0][0] + Math.sin(elapsed * 0.2) * 0.8;
    utuh.rotation.y = Math.sin(elapsed * 0.9) * 0.5;
    julak.rotation.y = 0.5 + Math.sin(elapsed * 0.6) * 0.2;
  };
  /** The wheel turns faster while the mill runs. */
  const setSpeed = (speed: number) => (life.speed = speed);
  return { group, tick, setSpeed };
}
