import * as THREE from "three";
import { map, times } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { gableRoof, stilts } from "./hut";
import { COLORS, makeBowl, makeItem } from "./items";
import { SIZE } from "./layout";
import type { Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";
import { fill } from "./text";
import type { Labels } from "./types";

/**
 * The walkway's ends: the jetty where batches wait (sago logs, Nelson and
 * his canoe), the Ondofolo's stilt house with its black, red and white
 * band, and the serving sempe, each named and counting what landed in it.
 */

const deckOf = (width: number, depth: number) => {
  const group = new THREE.Group();
  const floor = makeBlock(width, 0.1, depth, { color: COLORS.woodLight, halftone: 0.35, hasGrid: true, gridColor: COLORS.wood }, 0.05);
  floor.position.y = -0.1;
  group.add(floor, ...stilts(width, depth));
  return group;
};

export function makeJetty(palette: GamePalette) {
  const { nila, gold } = palette;
  const group = deckOf(1.3, 1.3);
  const logs = times(3, (index) => {
    const log = makeItem("log");
    log.position.set(-0.3 + (index % 2) * 0.12, index < 2 ? 0 : 0.22, -0.4 + (index % 2) * 0.26);
    return log;
  });
  const nelson = makeFigure(nila, gold);
  nelson.scale.setScalar(0.72);
  nelson.position.set(-0.42, 0, 0.38);
  group.add(...logs, nelson);
  return { group: shadowed(group), nelson, spot: new THREE.Vector3(0.2, 0.02, 0.05) };
}

export function makeHouse(labels: Labels, palette: GamePalette, k: number) {
  const { ink, soga, paper } = palette;
  const group = pickable(deckOf(1.6, 1.6), { house: true });
  const walls = makeBlock(1.2, 0.75, 0.9, { color: "#b98f5e", halftone: 0.4 }, 0.05);
  walls.position.z = -0.25;
  const bands = map([ink, soga, paper], (color, index) => {
    const block = makeBlock(1.24, 0.07, 0.94, { color, halftone: 0.2 }, 0.02);
    block.position.set(0, 0.42 + index * 0.07, -0.25);
    return block;
  });
  const roof = gableRoof(1.2, 0.9, 0.75);
  roof.position.set(0, 0.75, -0.25);
  const chief = makeFigure(soga, ink);
  chief.position.set(0.35, 0, 0.45);
  const feather = makeBlock(0.05, 0.3, 0.05, { color: ink }, 0.02);
  feather.position.set(0.35, 1.15, 0.45);
  const sign = pickable(label(labels.houseSign, { color: paper, background: soga, border: ink, size: SIZE.house * k }), { house: true });
  sign.position.set(0, 2.0, 0);
  const plates = makeBowl(0.2, COLORS.papeda);
  plates.position.set(-0.4, 0, 0.45);
  group.add(walls, ...bands, roof, chief, feather, sign, plates, hitBox(1.6, 1.8, 1.6));
  return { group: shadowed(group), door: new THREE.Vector3(-0.1, 0.02, 0.4), chief };
}

export function makePot(name: string, labels: Labels, palette: GamePalette, plan: Plan) {
  const { k, potLabel } = plan;
  const { paper, nila, ink, soga } = palette;
  const group = pickable(new THREE.Group(), { pot: name });
  const body = new THREE.Group();
  const stand = makeBlock(0.8, 0.1, 0.8, { color: COLORS.woodLight, halftone: 0.35 }, 0.05);
  stand.position.y = -0.1;
  const bowl = makeBowl(0.32, null);
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), makeRisoMaterial({ color: COLORS.papeda, halftone: 0.2 }));
  mound.position.y = 0.12;
  mound.scale.set(1, 0.001, 1);
  body.add(stand, bowl, mound);
  const opts = { color: paper, background: nila, border: ink, size: SIZE.item * k };
  const tag = pickable(label(name, opts), { pot: name });
  tag.position.set(potLabel.dx, potLabel.y, potLabel.dz);
  group.add(shadowed(body), tag, hitBox(0.9, 0.7, 0.9));
  const life = { t: 9, isHot: false, n: 0 };
  return {
    group,
    bump: () => (life.t = 0),
    setHot: (isOn: boolean) => (life.isHot = isOn),
    /** How many batches landed here (shown on the tag and as the papeda mound). */
    setCount: (n: number) => {
      if (n === life.n) return;
      life.n = n;
      retext(tag, n ? fill(labels.potCount, { p: name, n }) : name, n > 1 ? { ...opts, background: soga } : opts);
      mound.scale.set(1, n ? Math.min(1, 0.4 + 0.3 * n) : 0.001, 1);
    },
    tick: (deltaSeconds: number) => {
      life.t += deltaSeconds;
      const hop = Math.sin(Math.min(life.t * 9, Math.PI)) * 0.12 * Math.exp(-life.t * 2) + (life.isHot ? 0.06 : 0);
      body.position.y += (hop - body.position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

export type Pot = ReturnType<typeof makePot>;
