import * as THREE from "three";
import { get } from "lodash-es";
import type { PartRegistrar, SharedSurfacePack } from "./types";
import { createMirrorMaterials } from "./sculpt-mirror-materials";
import { makeNestedShelf, makeSelfMirror } from "./sculpt-mirror-shelf";
import { makeHarborFence, makeSieveGate, makeTwinMirrors } from "./sculpt-mirror-vortex";
import assembly3dCopy from "@/data/copy/assembly3d.json";

const VARIANT = "mirror-vortex";
const DECK_TOP = -0.61;

/** Labels live in `copy/assembly3d.json` under `parts["mirror-vortex"]`; topic `parts3d` overrides them. */
const labelFor = (step: number): string => get(assembly3dCopy.parts, [VARIANT, String(step)], "");

const at = (x: number, z: number, lift = 0) => new THREE.Vector3(x, DECK_TOP + lift, z);

export function buildMirrorVortexDiorama(
  root: THREE.Group,
  surface: SharedSurfacePack,
  registerPart: PartRegistrar
) {
  const materials = createMirrorMaterials(surface);
  const { darkTeak, obsidian, gold } = materials;

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.5, 0.34, 8), [darkTeak, obsidian, darkTeak]);
  plinth.position.y = -0.78;
  plinth.rotation.y = Math.PI / 8;
  plinth.castShadow = plinth.receiveShadow = true;
  root.add(plinth);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.05, 10, 8), gold);
  trim.rotation.set(Math.PI / 2, 0, Math.PI / 8);
  trim.position.y = DECK_TOP + 0.02;
  root.add(trim);

  const shelf = makeNestedShelf(materials);
  shelf.rotation.y = 0.55;
  registerPart(1, labelFor(1), shelf, at(-1.35, -0.95), at(-2.3, -1.55, 1.0), 0.75);

  const selfMirror = makeSelfMirror(materials);
  selfMirror.rotation.y = -0.55;
  registerPart(2, labelFor(2), selfMirror, at(1.35, -0.95), at(2.3, -1.55, 1.0), 0.6);

  registerPart(3, labelFor(3), makeSieveGate(materials), at(0, 1.45), at(0, 2.55, 1.0), 0.8);

  registerPart(4, labelFor(4), makeTwinMirrors(materials), at(0, -0.1), at(0, -0.1, 1.55), 0.95);

  const fence = makeHarborFence(materials);
  fence.rotation.y = 0.4;
  registerPart(5, labelFor(5), fence, at(-1.5, 0.9), at(-2.55, 1.55, 0.9), 0.7);
}
