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
  group: THREE.Group;
  hinge: THREE.Group;
  panel: THREE.Mesh;
  motif: THREE.Mesh;
  lamp: THREE.Mesh;
  tag: THREE.Sprite;
  door: number | null;
  look: string;
}

export function makeDoorKit(plan: Plan, palette: GamePalette) {
  const { dx, t } = plan;
  const doorW = Math.min(0.62, dx * 0.56);
  const mats = {
    invited: makeRisoMaterial({ color: palette.soga, halftone: 0.4 }),
    plain: makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.4 }),
    motif: makeRisoMaterial({ color: palette.gold, halftone: 0.2 }),
    lampOff: makeRisoMaterial({ color: palette.inkSoft, halftone: 0.2 }),
    lampOn: makeRisoMaterial({ color: palette.gold, emissive: palette.gold, emissiveIntensity: 1.3 }),
  };
  const frame = makeBlock(doorW + 0.14, HOUSE.door + 0.08, 0.1, { color: WOOD, halftone: 0.3 }, 0.03);
  const panelGeo = new THREE.BoxGeometry(doorW, HOUSE.door - 0.04, 0.06);
  const motifGeo = new THREE.OctahedronGeometry(0.11, 0);
  const lampGeo = new THREE.SphereGeometry(0.07, 10, 8);
  const postGeo = new THREE.CylinderGeometry(0.06, 0.07, HOUSE.floor, 6);
  const postMat = makeRisoMaterial({ color: WOOD });
  const blank = new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false });
  const tagY = HOUSE.floor + HOUSE.door + 0.1 + t / 2 / 0.8165;
  const looks = {
    invited: { color: palette.paper, background: palette.ink, border: palette.gold, size: t },
    plain: { color: palette.ink, size: t },
  };

  const makeSlot = (k: number): Slot => {
    const g = pickable(new THREE.Group(), { doorSlot: k });
    const f = frame.clone();
    f.position.set(0, HOUSE.floor - 0.02, 0.02);
    const hinge = new THREE.Group();
    hinge.position.set(-doorW / 2, HOUSE.floor + HOUSE.door / 2, 0.09);
    const panel = shadowed(new THREE.Mesh(panelGeo, mats.plain));
    panel.position.x = doorW / 2;
    const motif = new THREE.Mesh(motifGeo, mats.motif);
    motif.position.set(doorW / 2, 0.12, 0.05);
    motif.scale.set(1, 1.4, 0.3);
    hinge.add(panel, motif);
    const lamp = new THREE.Mesh(lampGeo, mats.lampOff);
    lamp.position.set(doorW / 2 + 0.16, HOUSE.floor + HOUSE.door * 0.72, 0.18);
    const posts = map([HOUSE.depth - 0.12, -0.25], (z) => {
      const p = shadowed(new THREE.Mesh(postGeo, postMat));
      p.position.set(0, HOUSE.floor / 2, z);
      return p;
    });
    const tag = pickable(new THREE.Sprite(blank), { doorSlot: k });
    tag.renderOrder = 7;
    tag.position.set(0, tagY, 0.05);
    const hit = hitBox(dx * 0.9, HOUSE.door + 0.5, 0.5);
    hit.position.y += HOUSE.floor;
    g.add(f, hinge, lamp, ...posts, tag, hit);
    return { group: g, hinge, panel, motif, lamp, tag, door: null, look: "" };
  };

  const dispose = () => {
    [panelGeo, motifGeo, lampGeo, postGeo].forEach((g) => g.dispose());
    blank.dispose();
  };
  return { mats, looks, makeSlot, dispose };
}
