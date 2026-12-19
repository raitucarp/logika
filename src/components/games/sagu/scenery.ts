import * as THREE from "three";
import { map, times, values } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { stilts } from "./hut";
import { COLORS } from "./items";
import { STAND_DZ } from "./layout";
import { stationPath } from "./paths";
import type { Plan } from "./plan";

/**
 * Lake Sentani around the line (site frame, never framed by the camera):
 * the calm water, the plank walkway on stilts with its piers and alleys,
 * a deck under the pots, sago palms on the shore, the Cycloop hills
 * behind, canoes drifting, and Mama Ruth on the walkway.
 */

const plank = (x0: number, z0: number, x1: number, z1: number, wide = 0.5) => {
  const [w, d] = [Math.abs(x1 - x0) + wide, Math.abs(z1 - z0) + wide];
  const group = new THREE.Group();
  const block = makeBlock(w, 0.08, d, { color: COLORS.woodLight, halftone: 0.4, hasGrid: true, gridColor: COLORS.wood }, 0.03);
  block.position.y = -0.09;
  group.add(block, ...(w * d > 1.2 ? stilts(Math.max(w, 0.4), Math.max(d, 0.4)) : []));
  group.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return group;
};

/** A sago palm: a ringed trunk and long arching fronds. */
function sagoPalm(palette: GamePalette, height: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, height, 7), makeRisoMaterial({ color: COLORS.bark, halftone: 0.5 }));
  trunk.position.y = height / 2;
  const leaf = makeRisoMaterial({ color: palette.sage, halftone: 0.5 });
  const fronds = times(7, (index) => {
    const holder = new THREE.Group();
    holder.position.y = height;
    holder.rotation.set(0, (index / 7) * Math.PI * 2, 0.9 + (index % 2) * 0.25);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.03), leaf);
    mesh.position.y = 0.5;
    holder.add(mesh);
    return holder;
  });
  group.add(trunk, ...fronds);
  return shadowed(group);
}

export function buildScenery(plan: Plan, palette: GamePalette) {
  const { nila, sage, clay, soga, paper } = palette;
  const { scenery, spots, potSpots, isTall } = plan;
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = scenery;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), makeWaterMaterial(nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set((x0 + x1) / 2, -0.55, (z0 + z1) / 2 - 6);
  const spine = plank(plan.spine.x0, 0, plan.spine.x1, 0, 0.55);
  const piers = map(Object.keys(spots), (id) => {
    const pts = stationPath(plan, id);
    return map(pts.slice(1), ({ x, z }, index) => plank(pts[index].x, pts[index].z, x, z, 0.4));
  }).flat();
  const pots = values(potSpots);
  const potDeck = match(pots)
    .when(() => pots.length, () => isTall
      ? plank(pots[0].x, 0.6, pots[pots.length - 1].x, 1.15, 0.9)
      : plank(plan.spine.x1, pots[0].z, pots[0].x, pots[pots.length - 1].z, 0.9))
    .otherwise(() => null);
  const hills = map([[-4, 1.0, 5.5], [2.5, 1.5, 6.5], [8, 0.9, 5]], ([dx, s, r]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, 2.6 * s, 9), makeRisoMaterial({ color: "#5d7f63", halftone: 0.55 }));
    hill.position.set((x0 + x1) / 2 + dx * 1.4, 0.4, z0 - 9);
    return hill;
  });
  const palms = map([[x0 - 0.4, z0 + 0.5, 1.9], [x1 + 0.2, z0 + 1.2, 2.2], [(x0 + x1) / 2 - 2, z0 - 2.2, 2.4], [x1 + 0.8, z1 - 1.5, 1.7]], ([x, z, h], index) => {
    const group = index % 2 ? sagoPalm(palette, h) : makeTree(sage, clay, h);
    group.position.set(x, -0.5, z);
    return group;
  });
  const canoes = times(2, (index) => {
    const block = makeBlock(1.6, 0.18, 0.42, { color: "#5b3a22", halftone: 0.35 }, 0.18);
    const rower = makeFigure(index ? soga : clay, paper);
    rower.scale.setScalar(0.7);
    rower.position.set(0.2, 0.12, 0);
    block.add(rower);
    return block;
  });
  const ruth = makeFigure(soga, paper);
  ruth.scale.setScalar(0.85);
  const first = values(spots)[0] ?? { x: 0, z: -1 };
  ruth.position.set(first.x - 0.55, 0, first.z + STAND_DZ + 0.1);
  group.add(water, spine, ...piers, ...(potDeck ? [potDeck] : []), ...hills, ...palms, ...canoes, ruth);
  group.traverse(({ userData }) => (userData.noFrame = true));

  const tick = (_dt: number, elapsed: number) => {
    canoes.forEach(({ position, rotation }, index) => {
      position.set(x0 + ((elapsed * 0.25 + index * 7) % (x1 - x0 + 4)) - 2, -0.5 + Math.sin(elapsed * 1.3 + index) * 0.03, z0 - 1.2 - index * 1.6);
      rotation.z = Math.sin(elapsed * 0.9 + index * 2) * 0.03;
    });
    ruth.rotation.y = Math.sin(elapsed * 0.6) * 0.5;
    palms.forEach(({ rotation }, index) => (rotation.z = Math.sin(elapsed * 0.7 + index) * 0.02));
  };
  return { group, tick, ruth };
}
