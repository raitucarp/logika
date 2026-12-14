import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { tripleCode, zigzag } from "@/components/formats/labs/pai-math";
import { CELL_H, COMPARTMENTS, PICK, numberSlip, rod, type HerbMats } from "./sculpt-herb-mats";

/** Counter top height above the floor. */
export const COUNTER_Y = 0.42;

/** A lidded porcelain herb jar. */
function jar(body: THREE.Material, glaze: THREE.Material) {
  const g = new THREE.Group();
  g.add(place(new THREE.SphereGeometry(0.11, 20, 14), body, 0, 0.11, 0));
  g.add(place(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 18), glaze, 0, 0.22, 0));
  g.add(place(new THREE.SphereGeometry(0.035, 12, 8), body, 0, 0.255, 0));
  return g;
}

/** The shop floor in old patterned tiles, and the long teak counter in front of the cabinet with two herb jars. */
export function buildHerbShop(root: THREE.Group, mats: HerbMats, floorY: number, half: number, counterZ: number) {
  root.add(place(new THREE.BoxGeometry(half * 2 + 0.2, 0.2, half * 2 + 0.2), mats.darkTeak, 0, floorY - 0.1, 0));
  const floor = place(new THREE.PlaneGeometry(half * 2, half * 2), mats.tiles, 0, floorY + 0.002, 0);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const counter = new THREE.Group();
  counter.add(place(new THREE.BoxGeometry(3.2, 0.05, 0.6), mats.teak, 0, COUNTER_Y, 0));
  counter.add(place(new THREE.BoxGeometry(3.1, COUNTER_Y - 0.03, 0.5), mats.darkTeak, 0, (COUNTER_Y - 0.03) / 2, 0));
  const glaze = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.3 });
  forEach([-1.4, 1.4], (x, i) => {
    const j = jar(mats.porcelain[i % mats.porcelain.length], glaze);
    j.position.set(x, COUNTER_Y + 0.025, -0.1);
    counter.add(j);
  });
  counter.position.set(0, floorY, counterZ);
  root.add(counter);
}

/** Mei's tools for reading a code back, set on the counter: the open ledger of codes and a wooden abacus. */
export function makeLedgerAbacus(mats: HerbMats) {
  const g = new THREE.Group();
  forEach([-1, 1], (s) => {
    const page = place(new THREE.BoxGeometry(0.26, 0.008, 0.34), mats.paper, s * 0.135, 0.012, 0);
    page.rotation.z = -s * 0.05;
    g.add(page);
    forEach(range(6), (i) => g.add(place(new THREE.BoxGeometry(0.2, 0.002, 0.006), mats.iron, s * 0.135, 0.019, -0.13 + i * 0.05)));
  });
  g.add(place(new THREE.BoxGeometry(0.56, 0.012, 0.38), mats.clothCoral, 0, 0.004, 0));
  const abacus = new THREE.Group();
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.04), mats.darkTeak, 0, 0, -0.13));
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.04), mats.darkTeak, 0, 0, 0.13));
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.02), mats.darkTeak, 0, 0, -0.06));
  forEach(range(7), (i) => {
    const x = -0.21 + i * 0.07;
    abacus.add(rod(mats.iron, new THREE.Vector3(x, 0, -0.13), new THREE.Vector3(x, 0, 0.13), 0.004));
    forEach(range(i % 3 === 0 ? 3 : 2), (b) => abacus.add(place(new THREE.SphereGeometry(0.018, 12, 8), mats.bead, x, 0, -0.1 + b * 0.04 + (b > 0 ? 0.08 : 0))));
  });
  abacus.position.set(0.55, 0.02, 0);
  abacus.rotation.y = -0.3;
  g.add(abacus);
  return g;
}

/**
 * Step 6 · drawer ⟨1, 2⟩ (code 7) pulled out onto the counter with four inner compartments; compartment k
 * carries the code g(g(1, 2), k) = g(7, k): 35, 43, 52, 62. A triple ⟨n, m, k⟩ gets one number.
 */
export function makeCompartmentDrawer(mats: HerbMats) {
  const g = new THREE.Group();
  const w = 0.7;
  const d = 0.4;
  const h = CELL_H * 0.8;
  g.add(place(new THREE.BoxGeometry(w, 0.015, d), mats.inner, 0, 0.008, 0));
  forEach([-1, 1], (s) => g.add(place(new THREE.BoxGeometry(0.015, h, d), mats.teak, (s * w) / 2, h / 2, 0)));
  g.add(place(new THREE.BoxGeometry(w, h, 0.015), mats.teak, 0, h / 2, -d / 2));
  g.add(place(new THREE.BoxGeometry(w + 0.03, h + 0.04, 0.025), mats.front, 0, h / 2, d / 2));
  const front = numberSlip(String(zigzag(PICK)), "#ebc163", 0.18, 0.1);
  front.position.set(0, h * 0.6, d / 2 + 0.014);
  g.add(front);
  const herbColors = [0xe8c14e, 0xc0392b, 0x5f8f4e, 0x8a4b2a];
  forEach(range(COMPARTMENTS), (k) => {
    const x = -w / 2 + ((k + 0.5) * w) / COMPARTMENTS;
    if (k > 0) g.add(place(new THREE.BoxGeometry(0.01, h * 0.7, d), mats.teak, -w / 2 + (k * w) / COMPARTMENTS, h * 0.35, 0));
    const herb = new THREE.MeshStandardMaterial({ color: herbColors[k % herbColors.length], roughness: 0.95, flatShading: true });
    forEach(range(5), (i) => g.add(place(new THREE.DodecahedronGeometry(0.03, 0), herb, x + ((i % 3) - 1) * 0.04, 0.03, -0.1 + Math.floor(i / 3) * 0.12)));
    const slip = numberSlip(String(tripleCode(PICK, k)), "#cfe6df", 0.13, 0.075);
    slip.position.set(x, h + 0.06, -d / 2 + 0.02);
    g.add(slip, rod(mats.iron, new THREE.Vector3(x, h, -d / 2 + 0.01), new THREE.Vector3(x, h + 0.025, -d / 2 + 0.01), 0.004));
  });
  return g;
}
