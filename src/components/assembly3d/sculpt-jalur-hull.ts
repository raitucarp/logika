import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { numberSlip } from "./sculpt-herb-mats";
import { person } from "./sculpt-jalur-rowers";
import { BEAM, FIGURE, GAP, HULL_D, HULL_L, SEATS, type JalurMats, seatX } from "./sculpt-jalur-mats";

/** The hull's outline from above: a long lens of half-width w/2, pointed at both ends. */
const lens = (length: number, w: number) => {
  const pts = map(range(0, 41), (i) => {
    const x = -length / 2 + (i / 40) * length;
    return new THREE.Vector2(x, (w / 2) * Math.sqrt(Math.max(0, 1 - ((2 * x) / length) ** 4)));
  });
  return new THREE.Shape([...pts, ...map([...pts].reverse(), ({ x, y }) => new THREE.Vector2(x, -y))]);
};

/** A slab of the lens outline, `depth` thick, whose top lies at y. */
const slab = (w: number, depth: number, mat: THREE.Material, y: number) => {
  const geo = new THREE.ExtrudeGeometry(lens(HULL_L, w), { depth, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  return place(geo, mat, 0, y, 0);
};

/** Sari's drum (gendang) on its little stand. */
function drum(mats: JalurMats) {
  const { rim, paper } = mats;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16), rim, 0, 0.05, 0));
  group.add(place(new THREE.CylinderGeometry(0.061, 0.061, 0.008, 16), paper, 0, 0.104, 0));
  return group;
}

/**
 * Step 1 · the jalur: one long hull hollowed from a single trunk, a red rim, an upswept gilded prow; Ujang
 * dancing at the bow and Sari with her drum at the stern. Its seats run on, in the story, without end.
 */
export function makeJalurHull(mats: JalurMats) {
  const { hull, rim, teak, gold, ribbonGold, ribbonTeal } = mats;
  const group = new THREE.Group();
  group.add(slab(BEAM, HULL_D, hull, 0), slab(BEAM + 0.025, 0.025, rim, 0.01), slab(BEAM - 0.06, 0.008, teak, 0.011));
  const prow = place(new THREE.ConeGeometry(0.04, 0.3, 10), gold, -HULL_L / 2 - 0.02, 0.12, 0);
  prow.rotation.z = Math.PI / 3;
  group.add(prow, place(new THREE.SphereGeometry(0.035, 12, 8), rim, -HULL_L / 2 - 0.13, 0.2, 0));
  const stern = place(new THREE.ConeGeometry(0.03, 0.2, 10), gold, HULL_L / 2 + 0.01, 0.08, 0);
  stern.rotation.z = -Math.PI / 3;
  group.add(stern);
  const ujang = person(mats, ribbonGold, "standing", 1);
  ujang.scale.setScalar(FIGURE);
  ujang.rotation.set(0, -Math.PI / 2, 0.12);
  ujang.position.set(seatX(1) - GAP * 1.1, 0.01, 0);
  const sari = person(mats, ribbonTeal, "standing", -1);
  sari.scale.setScalar(FIGURE);
  sari.rotation.y = -Math.PI / 2;
  sari.position.set(seatX(SEATS) + GAP * 1.5, 0.01, 0);
  const d = drum(mats);
  d.position.set(seatX(SEATS) + GAP * 0.85, 0.01, 0);
  group.add(ujang, sari, d);
  return group;
}

/** Step 2 · sixteen thwarts across the hull, numbered 1 … 16 from the bow on slips along the near side. */
export function makeJalurThwarts(mats: JalurMats) {
  const group = new THREE.Group();
  forEach(range(1, SEATS + 1), (s) => {
    group.add(place(new THREE.BoxGeometry(0.05, 0.018, BEAM - 0.04), mats.teak, seatX(s), 0.02, 0));
    const slip = numberSlip(String(s), s === 1 ? "#ebc163" : "#f6efe0", 0.12, 0.07);
    slip.position.set(seatX(s), -0.035, BEAM / 2 + 0.016);
    group.add(slip);
  });
  return group;
}

/** The Kuantan at Teluk Kuantan: olive water, a muddy far bank with the spectators' tents, and the near bank. */
export function buildKuantan(root: THREE.Group, mats: JalurMats, ground: number) {
  const { mud, water, grass, clothCoral, clothTeal, clothIndigo, darkTeak } = mats;
  root.add(place(new THREE.BoxGeometry(5.0, 0.2, 4.2), mud, 0, ground - 0.12, 0));
  root.add(place(new THREE.BoxGeometry(5.0, 0.02, 2.5), water, 0, ground + 0.0, -0.05));
  root.add(place(new THREE.BoxGeometry(5.0, 0.1, 0.8), grass, 0, ground + 0.03, -1.7));
  root.add(place(new THREE.BoxGeometry(5.0, 0.1, 0.85), grass, 0, ground + 0.03, 1.68));
  const awnings = [clothCoral, clothTeal, clothIndigo];
  forEach(range(-3, 4), (i) => {
    const tent = new THREE.Group();
    tent.add(place(new THREE.ConeGeometry(0.3, 0.22, 4), awnings[(i + 3) % awnings.length], 0, 0.42, 0));
    forEach([-1, 1], (side) => tent.add(place(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), darkTeak, side * 0.18, 0.17, 0)));
    tent.rotation.y = Math.PI / 4;
    tent.position.set(i * 0.68, ground + 0.08, -1.75);
    root.add(tent);
  });
}
