import * as THREE from "three";
import { forEach, map, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { numberSlip } from "./sculpt-herb-materials";
import { person } from "./sculpt-jalur-rowers";
import {
  BEAM,
  FIGURE,
  GAP,
  HULL_DEPTH,
  HULL_LENGTH,
  SEATS,
  type JalurMaterials,
  seatX,
} from "./sculpt-jalur-materials";

const mirrorHullPoint = ({ x, y }: THREE.Vector2) => new THREE.Vector2(x, -y);

/** The hull's outline from above: a long lens of half-width w/2, pointed at both ends. */
const lens = (length: number, width: number) => {
  const createPoint = (index: number) => {
    const x = -length / 2 + (index / 40) * length;
    return new THREE.Vector2(x, (width / 2) * Math.sqrt(Math.max(0, 1 - ((2 * x) / length) ** 4)));
  };
  const points = map(range(0, 41), createPoint);
  return new THREE.Shape([...points, ...map([...points].reverse(), mirrorHullPoint)]);
};

/** A slab of the lens outline, `depth` thick, whose top lies at y. */
const slab = (width: number, depth: number, material: THREE.Material, y: number) => {
  const geometry = new THREE.ExtrudeGeometry(lens(HULL_LENGTH, width), { depth, bevelEnabled: false });
  geometry.rotateX(Math.PI / 2);
  return place(geometry, material, 0, y, 0);
};

/** Sari's drum (gendang) on its little stand. */
function drum(materials: JalurMaterials) {
  const { rim, paper } = materials;
  const group = new THREE.Group();
  group.add(place(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 16), rim, 0, 0.05, 0));
  group.add(place(new THREE.CylinderGeometry(0.061, 0.061, 0.008, 16), paper, 0, 0.104, 0));
  return group;
}

/**
 * Step 1 · the jalur: one long hull hollowed from a single trunk, a red rim, an upswept gilded prow; Ujang
 * dancing at the bow and Sari with her drum at the stern. Its seats run on, in the story, without end.
 */
export function makeJalurHull(materials: JalurMaterials) {
  const { hull, rim, teak, gold, ribbonGold, ribbonTeal } = materials;
  const group = new THREE.Group();
  group.add(
    slab(BEAM, HULL_DEPTH, hull, 0),
    slab(BEAM + 0.025, 0.025, rim, 0.01),
    slab(BEAM - 0.06, 0.008, teak, 0.011)
  );
  const prow = place(new THREE.ConeGeometry(0.04, 0.3, 10), gold, -HULL_LENGTH / 2 - 0.02, 0.12, 0);
  prow.rotation.z = Math.PI / 3;
  group.add(prow, place(new THREE.SphereGeometry(0.035, 12, 8), rim, -HULL_LENGTH / 2 - 0.13, 0.2, 0));
  const stern = place(new THREE.ConeGeometry(0.03, 0.2, 10), gold, HULL_LENGTH / 2 + 0.01, 0.08, 0);
  stern.rotation.z = -Math.PI / 3;
  group.add(stern);
  const ujang = person(materials, ribbonGold, "standing", 1);
  ujang.scale.setScalar(FIGURE);
  ujang.rotation.set(0, -Math.PI / 2, 0.12);
  ujang.position.set(seatX(1) - GAP * 1.1, 0.01, 0);
  const sari = person(materials, ribbonTeal, "standing", -1);
  sari.scale.setScalar(FIGURE);
  sari.rotation.y = -Math.PI / 2;
  sari.position.set(seatX(SEATS) + GAP * 1.5, 0.01, 0);
  const otherGroup = drum(materials);
  otherGroup.position.set(seatX(SEATS) + GAP * 0.85, 0.01, 0);
  group.add(ujang, sari, otherGroup);
  return group;
}

/** Step 2 · sixteen thwarts across the hull, numbered 1 … 16 from the bow on slips along the near side. */
export function makeJalurThwarts(materials: JalurMaterials) {
  const group = new THREE.Group();
  const placeNumberedThwart = (seat: number) => {
    group.add(place(new THREE.BoxGeometry(0.05, 0.018, BEAM - 0.04), materials.teak, seatX(seat), 0.02, 0));
    const slip = numberSlip(String(seat), seat === 1 ? "#ebc163" : "#f6efe0", 0.12, 0.07);
    slip.position.set(seatX(seat), -0.035, BEAM / 2 + 0.016);
    group.add(slip);
  };
  forEach(range(1, SEATS + 1), placeNumberedThwart);
  return group;
}

/** The Kuantan at Teluk Kuantan: olive water, a muddy far bank with the spectators' tents, and the near bank. */
export function buildKuantan(root: THREE.Group, materials: JalurMaterials, ground: number) {
  const { mud, water, grass, clothCoral, clothTeal, clothIndigo, darkTeak } = materials;
  root.add(place(new THREE.BoxGeometry(5.0, 0.2, 4.2), mud, 0, ground - 0.12, 0));
  root.add(place(new THREE.BoxGeometry(5.0, 0.02, 2.5), water, 0, ground + 0.0, -0.05));
  root.add(place(new THREE.BoxGeometry(5.0, 0.1, 0.8), grass, 0, ground + 0.03, -1.7));
  root.add(place(new THREE.BoxGeometry(5.0, 0.1, 0.85), grass, 0, ground + 0.03, 1.68));
  const awnings = [clothCoral, clothTeal, clothIndigo];
  const placeSpectatorTent = (index: number) => {
    const tent = new THREE.Group();
    tent.add(place(new THREE.ConeGeometry(0.3, 0.22, 4), awnings[(index + 3) % awnings.length], 0, 0.42, 0));
    const addTent = (side: number) =>
      tent.add(place(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), darkTeak, side * 0.18, 0.17, 0));
    forEach([-1, 1], addTent);
    tent.rotation.y = Math.PI / 4;
    tent.position.set(index * 0.68, ground + 0.08, -1.75);
    root.add(tent);
  };
  forEach(range(-3, 4), placeSpectatorTent);
}
