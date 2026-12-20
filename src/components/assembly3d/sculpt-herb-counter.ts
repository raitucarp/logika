import * as THREE from "three";
import { forEach, range } from "lodash-es";
import { place } from "./sculpt-mirror-shelf";
import { tripleCode, zigzag } from "@/components/formats/labs/pairing-math";
import { CELL_HEIGHT, COMPARTMENTS, PICK, numberSlip, rod, type HerbMaterials } from "./sculpt-herb-materials";

/** Counter top height above the floor. */
export const COUNTER_Y = 0.42;

/** A lidded porcelain herb jar. */
function jar(body: THREE.Material, glaze: THREE.Material) {
  const group = new THREE.Group();
  group.add(place(new THREE.SphereGeometry(0.11, 20, 14), body, 0, 0.11, 0));
  group.add(place(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 18), glaze, 0, 0.22, 0));
  group.add(place(new THREE.SphereGeometry(0.035, 12, 8), body, 0, 0.255, 0));
  return group;
}

/** The shop floor in old patterned tiles, and the long teak counter in front of the cabinet with two herb jars. */
export function buildHerbShop(
  root: THREE.Group,
  materials: HerbMaterials,
  floorY: number,
  half: number,
  counterZ: number
) {
  const { darkTeak, tiles, teak, porcelain } = materials;
  root.add(place(new THREE.BoxGeometry(half * 2 + 0.2, 0.2, half * 2 + 0.2), darkTeak, 0, floorY - 0.1, 0));
  const floor = place(new THREE.PlaneGeometry(half * 2, half * 2), tiles, 0, floorY + 0.002, 0);
  floor.rotation.x = -Math.PI / 2;
  root.add(floor);
  const counter = new THREE.Group();
  counter.add(place(new THREE.BoxGeometry(3.2, 0.05, 0.6), teak, 0, COUNTER_Y, 0));
  counter.add(place(new THREE.BoxGeometry(3.1, COUNTER_Y - 0.03, 0.5), darkTeak, 0, (COUNTER_Y - 0.03) / 2, 0));
  const glaze = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.3 });
  const placeHerbJar = (x: number, index: number) => {
    const group = jar(porcelain[index % porcelain.length], glaze);
    group.position.set(x, COUNTER_Y + 0.025, -0.1);
    counter.add(group);
  };
  forEach([-1.4, 1.4], placeHerbJar);
  counter.position.set(0, floorY, counterZ);
  root.add(counter);
}

/** Mei's tools for reading a code back, set on the counter: the open ledger of codes and a wooden abacus. */
export function makeLedgerAbacus(materials: HerbMaterials) {
  const { paper, iron, clothCoral, darkTeak, bead } = materials;
  const group = new THREE.Group();
  const placeLedgerPage = (side: number) => {
    const page = place(new THREE.BoxGeometry(0.26, 0.008, 0.34), paper, side * 0.135, 0.012, 0);
    page.rotation.z = -side * 0.05;
    group.add(page);
    const placePageLine = (index: number) =>
      group.add(place(new THREE.BoxGeometry(0.2, 0.002, 0.006), iron, side * 0.135, 0.019, -0.13 + index * 0.05));
    forEach(range(6), placePageLine);
  };
  forEach([-1, 1], placeLedgerPage);
  group.add(place(new THREE.BoxGeometry(0.56, 0.012, 0.38), clothCoral, 0, 0.004, 0));
  const abacus = new THREE.Group();
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.04), darkTeak, 0, 0, -0.13));
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.04), darkTeak, 0, 0, 0.13));
  abacus.add(place(new THREE.BoxGeometry(0.5, 0.03, 0.02), darkTeak, 0, 0, -0.06));
  const threadAbacusRod = (index: number) => {
    const x = -0.21 + index * 0.07;
    abacus.add(rod(iron, new THREE.Vector3(x, 0, -0.13), new THREE.Vector3(x, 0, 0.13), 0.004));
    const addAbacus = (index: number) =>
      abacus.add(
        place(new THREE.SphereGeometry(0.018, 12, 8), bead, x, 0, -0.1 + index * 0.04 + (index > 0 ? 0.08 : 0))
      );
    forEach(range(index % 3 === 0 ? 3 : 2), addAbacus);
  };
  forEach(range(7), threadAbacusRod);
  abacus.position.set(0.55, 0.02, 0);
  abacus.rotation.y = -0.3;
  group.add(abacus);
  return group;
}

/**
 * Step 6 · drawer ⟨1, 2⟩ (code 7) pulled out onto the counter with four inner compartments; compartment k
 * carries the code g(g(1, 2), k) = g(7, k): 35, 43, 52, 62. A triple ⟨n, m, k⟩ gets one number.
 */
export function makeCompartmentDrawer(materials: HerbMaterials) {
  const { inner, teak, front: frontMaterial, iron } = materials;
  const group = new THREE.Group();
  const width = 0.7;
  const depth = 0.4;
  const height = CELL_HEIGHT * 0.8;
  group.add(place(new THREE.BoxGeometry(width, 0.015, depth), inner, 0, 0.008, 0));
  const addSide = (side: number) =>
    group.add(place(new THREE.BoxGeometry(0.015, height, depth), teak, (side * width) / 2, height / 2, 0));
  forEach([-1, 1], addSide);
  group.add(place(new THREE.BoxGeometry(width, height, 0.015), teak, 0, height / 2, -depth / 2));
  group.add(place(new THREE.BoxGeometry(width + 0.03, height + 0.04, 0.025), frontMaterial, 0, height / 2, depth / 2));
  const front = numberSlip(String(zigzag(PICK)), "#ebc163", 0.18, 0.1);
  front.position.set(0, height * 0.6, depth / 2 + 0.014);
  group.add(front);
  const herbColors = [0xe8c14e, 0xc0392b, 0x5f8f4e, 0x8a4b2a];
  const fillInnerCompartment = (compartmentIndex: number) => {
    const x = -width / 2 + ((compartmentIndex + 0.5) * width) / COMPARTMENTS;
    if (compartmentIndex > 0)
      group.add(
        place(
          new THREE.BoxGeometry(0.01, height * 0.7, depth),
          teak,
          -width / 2 + (compartmentIndex * width) / COMPARTMENTS,
          height * 0.35,
          0
        )
      );
    const herb = new THREE.MeshStandardMaterial({
      color: herbColors[compartmentIndex % herbColors.length],
      roughness: 0.95,
      flatShading: true,
    });
    const scatterHerbPiece = (index: number) =>
      group.add(
        place(
          new THREE.DodecahedronGeometry(0.03, 0),
          herb,
          x + ((index % 3) - 1) * 0.04,
          0.03,
          -0.1 + Math.floor(index / 3) * 0.12
        )
      );
    forEach(range(5), scatterHerbPiece);
    const slip = numberSlip(String(tripleCode(PICK, compartmentIndex)), "#cfe6df", 0.13, 0.075);
    slip.position.set(x, height + 0.06, -depth / 2 + 0.02);
    group.add(
      slip,
      rod(
        iron,
        new THREE.Vector3(x, height, -depth / 2 + 0.01),
        new THREE.Vector3(x, height + 0.025, -depth / 2 + 0.01),
        0.004
      )
    );
  };
  forEach(range(COMPARTMENTS), fillInnerCompartment);
  return group;
}
