import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { HOUSE } from "./layout";
import type { Plan } from "./plan";
import { hitBox } from "./sprites";

/**
 * The pieces of one door slot, sharing geometry and materials: frame, a
 * panel on a hinge (with a gold carving on invited doors), a lamp, two
 * stilts under the gallery, the number plaque and a generous hit volume.
 */

export const WOOD = "#7a4b2a";
export const WOOD_LIGHT = "#b98a5a";

export interface Slot {
  readonly group: THREE.Group;
  readonly hinge: THREE.Group;
  readonly panel: THREE.Mesh;
  readonly motif: THREE.Mesh;
  readonly lamp: THREE.Mesh;
  readonly tag: THREE.Sprite;
  door: number | null;
  look: string;
}

const disposeEntry = (
  entry: THREE.SphereGeometry | THREE.BoxGeometry | THREE.CylinderGeometry | THREE.OctahedronGeometry
) => entry.dispose();

export function makeDoorKit(plan: Plan, palette: GamePalette) {
  const { soga, gold, inkSoft, paper, ink } = palette;
  const { deltaX, textSize } = plan;
  const doorWidth = Math.min(0.62, deltaX * 0.56);
  const materials = {
    invited: makeRisoMaterial({ color: soga, halftone: 0.4 }),
    plain: makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.4 }),
    motif: makeRisoMaterial({ color: gold, halftone: 0.2 }),
    lampOff: makeRisoMaterial({ color: inkSoft, halftone: 0.2 }),
    lampOn: makeRisoMaterial({ color: gold, emissive: gold, emissiveIntensity: 1.3 }),
  };
  const frame = makeBlock(doorWidth + 0.14, HOUSE.door + 0.08, 0.1, { color: WOOD, halftone: 0.3 }, 0.03);
  const panelGeometry = new THREE.BoxGeometry(doorWidth, HOUSE.door - 0.04, 0.06);
  const motifGeometry = new THREE.OctahedronGeometry(0.11, 0);
  const lampGeometry = new THREE.SphereGeometry(0.07, 10, 8);
  const postGeometry = new THREE.CylinderGeometry(0.06, 0.07, HOUSE.floor, 6);
  const postMaterial = makeRisoMaterial({ color: WOOD });
  const blank = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false });
  const tagY = HOUSE.floor + HOUSE.door + 0.1 + textSize / 2 / 0.8165;
  const looks = {
    invited: { color: paper, background: ink, border: gold, size: textSize },
    plain: { color: ink, size: textSize },
  };

  const makeSlot = (slotOffset: number): Slot => {
    const group = pickable(new THREE.Group(), { doorSlot: slotOffset });
    const mesh = frame.clone();
    mesh.position.set(0, HOUSE.floor - 0.02, 0.02);
    const hinge = new THREE.Group();
    hinge.position.set(-doorWidth / 2, HOUSE.floor + HOUSE.door / 2, 0.09);
    const panel = shadowed(new THREE.Mesh(panelGeometry, materials.plain));
    panel.position.x = doorWidth / 2;
    const motif = new THREE.Mesh(motifGeometry, materials.motif);
    motif.position.set(doorWidth / 2, 0.12, 0.05);
    motif.scale.set(1, 1.4, 0.3);
    hinge.add(panel, motif);
    const lamp = new THREE.Mesh(lampGeometry, materials.lampOff);
    lamp.position.set(doorWidth / 2 + 0.16, HOUSE.floor + HOUSE.door * 0.72, 0.18);
    const createOtherMesh = (z: number) => {
      const otherMesh = shadowed(new THREE.Mesh(postGeometry, postMaterial));
      otherMesh.position.set(0, HOUSE.floor / 2, z);
      return otherMesh;
    };
    const posts = map([HOUSE.depth - 0.12, -0.25], createOtherMesh);
    const tag = pickable(new THREE.Sprite(blank), { doorSlot: slotOffset });
    tag.renderOrder = 7;
    tag.position.set(0, tagY, 0.05);
    const hit = hitBox(deltaX * 0.9, HOUSE.door + 0.5, 0.5);
    hit.position.y += HOUSE.floor;
    group.add(mesh, hinge, lamp, ...posts, tag, hit);
    return { group, hinge, panel, motif, lamp, tag, door: null, look: "" };
  };

  const dispose = () => {
    [panelGeometry, motifGeometry, lampGeometry, postGeometry].forEach(disposeEntry);
    blank.dispose();
  };
  return { materials, looks, makeSlot, dispose };
}
