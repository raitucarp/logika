import * as THREE from "three";
import { forEach, get, map, range } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { place } from "./sculpt-mirror-shelf";
import { createBatikMaterials, type BatikMaterials } from "./sculpt-batik-materials";
import { makeGawangan, makeLightTest, makeWaxedGraph } from "./sculpt-batik-frame";
import { makeCutStrips, makePracticeRack } from "./sculpt-batik-checks";
import { makeDyeJars } from "./sculpt-batik-jars";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "batik-plot";
const DECK_TOP = -0.6;
const HALF = 2.5;
const FRAME_Z = -1.05;
const LAMP_GAP = 0.5;
const DRYING_COLORS = [0x3b2a7a, 0x7a4a2a, 0x1f8f8a, 0xc8352b];

/** Labels live in `copy/assembly3d.json` under `parts["batik-plot"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

const createCloth = (dryingColor: number) =>
  new THREE.MeshStandardMaterial({ color: dryingColor, roughness: 0.85, side: THREE.DoubleSide });

/** The workshop floor: a teak deck with a rattan border, and finished cloths drying on a line along the back. */
function buildWorkshop(root: THREE.Group, materials: BatikMaterials) {
  const { darkTeak, rattan, bamboo, iron } = materials;
  root.add(place(new THREE.BoxGeometry(HALF * 2, 0.3, HALF * 2), darkTeak, 0, DECK_TOP - 0.15, 0));
  const placeDeckBorder = (side: number) => {
    root.add(place(new THREE.BoxGeometry(HALF * 2 + 0.12, 0.08, 0.12), rattan, 0, DECK_TOP + 0.02, side * HALF));
    root.add(place(new THREE.BoxGeometry(0.12, 0.08, HALF * 2), rattan, side * HALF, DECK_TOP + 0.02, 0));
  };
  forEach([-1, 1], placeDeckBorder);
  const backZ = -HALF + 0.2;
  const addRoot = (x: number) =>
    root.add(place(new THREE.CylinderGeometry(0.035, 0.04, 1.6, 10), bamboo, x, DECK_TOP + 0.8, backZ));
  forEach([-2.2, 2.2], addRoot);
  const line = place(new THREE.CylinderGeometry(0.008, 0.008, 4.4, 6), iron, 0, DECK_TOP + 1.55, backZ);
  line.rotation.z = Math.PI / 2;
  root.add(line);
  const cloths = map(DRYING_COLORS, createCloth);
  const placeIndex = (index: number) =>
    place(new THREE.PlaneGeometry(0.55, 0.8), cloths[index % 4], -1.75 + index * 0.7, DECK_TOP + 1.13, backZ + 0.01);
  root.add(...map(range(6), placeIndex));
}

/**
 * "Canting Satu Titik": a batik tulis workshop where a function is a cloth with one wax dot per column.
 * Steps: the pemidangan with a gridded sheet (A × B) → the wax dots of the graph R_f → the oil lamp that
 * tests every column → Laras's practice cloth L → the strip cut out for f↾{b, h} → the dye jars of f[A] = ran f.
 */
export function buildBatikPlotDiorama(root: THREE.Group, surface: SharedSurfacePack, registerPart: PartRegistrar) {
  const materials = createBatikMaterials(surface);
  buildWorkshop(root, materials);

  registerPart(1, labelFor(1), makeGawangan(materials), at(0, FRAME_Z), at(-0.6, FRAME_Z - 0.5, 1.1), 0.9);
  registerPart(2, labelFor(2), makeWaxedGraph(materials), at(0, FRAME_Z, 0.002), at(0.9, FRAME_Z + 0.7, 1.3), 0.8);
  registerPart(
    3,
    labelFor(3),
    makeLightTest(materials, LAMP_GAP),
    at(0, FRAME_Z - LAMP_GAP),
    at(0.4, FRAME_Z - 1.1, 1.2),
    0.6
  );

  const rack = makePracticeRack(materials);
  rack.rotation.y = 0.45;
  registerPart(4, labelFor(4), rack, at(-1.55, 0.75), at(-2.3, 1.3, 0.9), 0.9);

  const strips = makeCutStrips(materials);
  strips.rotation.y = -0.4;
  registerPart(5, labelFor(5), strips, at(1.45, 0.6), at(2.3, 1.2, 0.9), 0.8);

  registerPart(6, labelFor(6), makeDyeJars(materials), at(0.15, 1.5), at(0.15, 2.3, 1.0), 0.8);
}
