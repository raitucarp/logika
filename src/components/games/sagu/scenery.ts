import * as THREE from "three";
import { map, times, values } from "lodash-es";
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
  const g = new THREE.Group();
  const b = makeBlock(w, 0.08, d, { color: COLORS.woodLight, halftone: 0.4, hasGrid: true, gridColor: COLORS.wood }, 0.03);
  b.position.y = -0.09;
  g.add(b, ...(w * d > 1.2 ? stilts(Math.max(w, 0.4), Math.max(d, 0.4)) : []));
  g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  return g;
};

/** A sago palm: a ringed trunk and long arching fronds. */
function sagoPalm(palette: GamePalette, h: number) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, h, 7), makeRisoMaterial({ color: COLORS.bark, halftone: 0.5 }));
  trunk.position.y = h / 2;
  const leaf = makeRisoMaterial({ color: palette.sage, halftone: 0.5 });
  const fronds = times(7, (i) => {
    const holder = new THREE.Group();
    holder.position.y = h;
    holder.rotation.set(0, (i / 7) * Math.PI * 2, 0.9 + (i % 2) * 0.25);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.03), leaf);
    f.position.y = 0.5;
    holder.add(f);
    return holder;
  });
  group.add(trunk, ...fronds);
  return shadowed(group);
}

export function buildScenery(plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const { x0, x1, z0, z1 } = plan.scenery;
  const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), makeWaterMaterial(palette.nila, palette.water, 0.95));
  water.rotation.x = -Math.PI / 2;
  water.position.set((x0 + x1) / 2, -0.55, (z0 + z1) / 2 - 6);
  const spine = plank(plan.spine.x0, 0, plan.spine.x1, 0, 0.55);
  const piers = map(Object.keys(plan.spots), (id) => {
    const pts = stationPath(plan, id);
    return map(pts.slice(1), (p, i) => plank(pts[i].x, pts[i].z, p.x, p.z, 0.4));
  }).flat();
  const pots = values(plan.potSpots);
  const potDeck = pots.length
    ? plan.tall
      ? plank(pots[0].x, 0.6, pots[pots.length - 1].x, 1.15, 0.9)
      : plank(plan.spine.x1, pots[0].z, pots[0].x, pots[pots.length - 1].z, 0.9)
    : null;
  const hills = map([[-4, 1.0, 5.5], [2.5, 1.5, 6.5], [8, 0.9, 5]], ([dx, s, r]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(r, 2.6 * s, 9), makeRisoMaterial({ color: "#5d7f63", halftone: 0.55 }));
    hill.position.set((x0 + x1) / 2 + dx * 1.4, 0.4, z0 - 9);
    return hill;
  });
  const palms = map([[x0 - 0.4, z0 + 0.5, 1.9], [x1 + 0.2, z0 + 1.2, 2.2], [(x0 + x1) / 2 - 2, z0 - 2.2, 2.4], [x1 + 0.8, z1 - 1.5, 1.7]], ([x, z, h], i) => {
    const p = i % 2 ? sagoPalm(palette, h) : makeTree(palette.sage, palette.clay, h);
    p.position.set(x, -0.5, z);
    return p;
  });
  const canoes = times(2, (i) => {
    const c = makeBlock(1.6, 0.18, 0.42, { color: "#5b3a22", halftone: 0.35 }, 0.18);
    const rower = makeFigure(i ? palette.soga : palette.clay, palette.paper);
    rower.scale.setScalar(0.7);
    rower.position.set(0.2, 0.12, 0);
    c.add(rower);
    return c;
  });
  const ruth = makeFigure(palette.soga, palette.paper);
  ruth.scale.setScalar(0.85);
  const first = values(plan.spots)[0] ?? { x: 0, z: -1 };
  ruth.position.set(first.x - 0.55, 0, first.z + STAND_DZ + 0.1);
  group.add(water, spine, ...piers, ...(potDeck ? [potDeck] : []), ...hills, ...palms, ...canoes, ruth);
  group.traverse((o) => (o.userData.noFrame = true));

  const tick = (_dt: number, elapsed: number) => {
    canoes.forEach((c, i) => {
      c.position.set(x0 + ((elapsed * 0.25 + i * 7) % (x1 - x0 + 4)) - 2, -0.5 + Math.sin(elapsed * 1.3 + i) * 0.03, z0 - 1.2 - i * 1.6);
      c.rotation.z = Math.sin(elapsed * 0.9 + i * 2) * 0.03;
    });
    ruth.rotation.y = Math.sin(elapsed * 0.6) * 0.5;
    palms.forEach((p, i) => (p.rotation.z = Math.sin(elapsed * 0.7 + i) * 0.02));
  };
  return { group, tick, ruth };
}
