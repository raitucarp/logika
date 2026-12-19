import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { makeRos } from "./people";
import type { Plan } from "./plan";

/**
 * The Kapuas at Pontianak on the night before Lebaran (site frame, never
 * framed by the camera): the near bank with a plank deck under the cannons
 * and a drum of carbide, bamboo oil torches, the wide brown river with a
 * sampan, and on the far bank Kak Ros by her board, stilt houses, a mosque
 * with a tiered roof, and palms.
 */

const EARTH = "#a88a5c";
const DECK = "#8a6038";
const STILT = "#5e3a22";

const mesh = (geo: THREE.BufferGeometry, color: string, halftone = 0.35) =>
  shadowed(new THREE.Mesh(geo, makeRisoMaterial({ color, halftone })));

function stiltHouse(palette: GamePalette) {
  const group = new THREE.Group();
  const body = makeBlock(1.2, 0.6, 0.9, { color: "#c9a26b", halftone: 0.4 }, 0.04);
  body.position.y = 0.45;
  const roof = mesh(new THREE.ConeGeometry(0.95, 0.55, 4), palette.soga);
  roof.position.y = 1.32;
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.75;
  const stilts = times(4, (i) => {
    const s = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), STILT);
    s.position.set(i % 2 ? 0.5 : -0.5, 0.2, i < 2 ? 0.35 : -0.35);
    return s;
  });
  group.add(body, roof, ...stilts);
  return group;
}

function mosque(palette: GamePalette) {
  const group = new THREE.Group();
  const hall = makeBlock(1.4, 0.7, 1.4, { color: palette.paper, halftone: 0.35 }, 0.05);
  const roofs = map([1.6, 1.15, 0.7], (r, i) => {
    const tier = mesh(new THREE.ConeGeometry(r, 0.42, 4), palette.nila);
    tier.position.y = 0.9 + i * 0.36;
    tier.rotation.y = Math.PI / 4;
    return tier;
  });
  const crown = mesh(new THREE.SphereGeometry(0.1, 10, 8), palette.gold);
  crown.position.y = 1.9;
  group.add(hall, ...roofs, crown);
  return group;
}

function torch(palette: GamePalette) {
  const group = new THREE.Group();
  const pole = mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.3, 6), "#c9a86a");
  pole.position.y = 0.65;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.22, 8),
    makeRisoMaterial({ color: palette.gold, emissive: "#ff8a1a", emissiveIntensity: 1.3, halftone: 0 })
  );
  flame.position.y = 1.42;
  group.add(pole, flame);
  return { group, flame };
}

export function buildScenery(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, bank, farBank, z0, z1 } = plan.scenery;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  const near = makeBlock(w, 0.4, z1 - bank, { color: EARTH, halftone: 0.35 }, 0.05);
  near.position.set(cx, -0.4, (bank + z1) / 2);
  const deckZ0 = -0.15 - 0.8 * plan.cg;
  const deckZ1 = plan.imanZ + 0.5 * plan.cg;
  const deck = makeBlock(plan.rowX1 - plan.rowX0 + 1.2, 0.08, deckZ1 - deckZ0, { color: DECK, halftone: 0.4, hasGrid: true, gridColor: STILT }, 0.03);
  deck.position.set((plan.rowX0 + plan.rowX1) / 2, -0.08, (deckZ0 + deckZ1) / 2);
  const far = makeBlock(w, 0.4, farBank - z0, { color: EARTH, halftone: 0.35 }, 0.05);
  far.position.set(cx, -0.4, (z0 + farBank) / 2);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(w + 8, bank - farBank + 0.4), makeWaterMaterial("#5c4a32", palette.water, 0.95));
  river.rotation.x = -Math.PI / 2;
  river.position.set(cx, -0.22, (bank + farBank) / 2);
  const drum = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 14), palette.inkSoft);
  drum.position.set(plan.rowX0 - 0.5, 0.28, -0.3);
  const torches = map([plan.rowX0 - 1.2, plan.rowX1 + 0.4], (x) => {
    const t = torch(palette);
    t.group.position.set(x, 0, bank + 0.25);
    return t;
  });
  const boat = makeBlock(1.3, 0.18, 0.42, { color: STILT, halftone: 0.4 }, 0.12);
  boat.position.set(x1 - 2.2, -0.26, (bank + farBank) / 2);
  const ros = makeRos(palette);
  ros.position.set(plan.gridX0 - 0.55, 0, plan.gridZ + 0.35);
  ros.rotation.y = 0.5;
  const houses = map([x0 + 1.2, x1 - 3.4], (x) => {
    const hs = stiltHouse(palette);
    hs.position.set(x, 0, z0 + 0.8);
    return hs;
  });
  const masjid = mosque(palette);
  masjid.position.set(x1 - 1.4, 0, z0 + 0.9);
  const palms = map([x0 + 2.6, x1 - 2.3], (x) => {
    const tree = makeTree(palette.sage, STILT, 1.7);
    tree.position.set(x, 0, plan.gridZ - 0.7);
    return tree;
  });
  group.add(near, deck, far, river, drum, boat, ros, masjid, ...houses, ...palms, ...map(torches, "group"));
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (elapsed: number) => {
    torches.forEach((t, i) => t.flame.scale.set(1, 0.85 + Math.sin(elapsed * 9 + i * 2) * 0.15, 1));
    boat.position.y = -0.26 + Math.sin(elapsed * 1.3) * 0.03;
    boat.rotation.z = Math.sin(elapsed * 1.1) * 0.04;
    ros.rotation.y = 0.5 + Math.sin(elapsed * 0.6) * 0.2;
  };
  return { group, tick };
}
