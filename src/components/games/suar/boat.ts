import * as THREE from "three";
import { makeBlock, makeFigure, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { TAG_Y, TEXT } from "./layout";
import { hitBox, label } from "./sprites";

/**
 * A Belitung fishing boat on its way to the answer line: a pointed hull, a
 * little wheelhouse, a mast with a lantern glowing in its signal's colour,
 * the skipper on deck, and its tag above (the colour's name, so the
 * signal never rests on colour alone). Koh Ahong's boat is red. The bow
 * points to −z (toward the lighthouse).
 */

const HULL_SHAPE = (() => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.25, -0.48);
  shape.lineTo(0.25, -0.48);
  shape.lineTo(0.25, 0.18);
  shape.quadraticCurveTo(0.2, 0.42, 0, 0.6);
  shape.quadraticCurveTo(-0.2, 0.42, -0.25, 0.18);
  shape.closePath();
  return shape;
})();
const HULL_GEOMETRY = new THREE.ExtrudeGeometry(HULL_SHAPE, {
  depth: 0.2,
  bevelEnabled: true,
  bevelSize: 0.03,
  bevelThickness: 0.03,
  bevelSegments: 1,
}).rotateX(-Math.PI / 2);
const MAST_GEOMETRY = new THREE.CylinderGeometry(0.022, 0.028, 0.62, 6);
const LAMP_GEOMETRY = new THREE.SphereGeometry(0.085, 12, 8);
const HALO_GEOMETRY = new THREE.SphereGeometry(0.16, 12, 8);
export const LAMP_ON = "#ffd36b";
const LAMP_OFF = "#3b2c14";

export interface BoatLook {
  readonly hull: string;
  readonly tag: string;
  readonly reverse: boolean;
  /** Lantern colour. */
  readonly lamp: string;
}

export function makeBoat(id: number, look: BoatLook, palette: GamePalette, ui: number) {
  const { paper, gold, paperDeep, soga, sage, ink } = palette;
  const { reverse } = look;
  const group = pickable(new THREE.Group(), { boat: id });
  const body = new THREE.Group();
  const hull = shadowed(new THREE.Mesh(HULL_GEOMETRY, makeRisoMaterial({ color: look.hull, halftone: 0.35 })));
  const rail = makeBlock(0.5, 0.05, 0.62, { color: paper, halftone: 0.2 }, 0.02);
  rail.position.set(0, 0.2, 0.12);
  const house = makeBlock(0.3, 0.24, 0.28, { color: reverse ? gold : paperDeep, halftone: 0.3 }, 0.04);
  house.position.set(0, 0.22, 0.24);
  const mast = shadowed(new THREE.Mesh(MAST_GEOMETRY, makeRisoMaterial({ color: "#5b3a22" })));
  mast.position.set(0, 0.5, -0.08);
  const lampMaterial = new THREE.MeshBasicMaterial({ color: look.lamp });
  const lamp = new THREE.Mesh(LAMP_GEOMETRY, lampMaterial);
  lamp.position.set(0, 0.84, -0.08);
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: look.lamp,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(HALO_GEOMETRY, haloMaterial);
  halo.position.copy(lamp.position);
  const skipper = makeFigure(reverse ? soga : sage, reverse ? ink : gold);
  skipper.scale.setScalar(0.5);
  skipper.position.set(0, 0.2, -0.28);
  body.add(hull, rail, house, mast, lamp, halo, skipper);
  const options = reverse
    ? { color: ink, background: gold, border: paper, size: TEXT.item * ui }
    : { color: ink, background: paper, border: gold, size: TEXT.item * ui };
  const tag = pickable(label(look.tag, options), { boat: id });
  tag.position.y = TAG_Y;
  const hit = hitBox(0.75, 1.0, 1.2);
  group.add(body, tag, hit);

  const life = { isHot: false, isLit: true };
  /** The lantern glows and breathes; the boat bobs (and lifts a little under the pointer). */
  const tick = (elapsed: number) => {
    lampMaterial.color.set(life.isLit ? look.lamp : LAMP_OFF);
    halo.visible = life.isLit;
    halo.scale.setScalar(1 + Math.sin(elapsed * 3 + id) * 0.18);
    body.position.y = Math.sin(elapsed * 1.6 + id) * 0.03 + (life.isHot ? 0.06 : 0);
    body.rotation.z += (Math.sin(elapsed * 1.1 + id * 2) * 0.04 - body.rotation.z) * 0.1;
  };
  return {
    group,
    body,
    tag,
    tick,
    setHot: (isOn: boolean) => (life.isHot = isOn),
    /** The lantern goes out once the boat has its answer. */
    setLit: (isOn: boolean) => (life.isLit = isOn),
  };
}

export type BoatMesh = ReturnType<typeof makeBoat>;
