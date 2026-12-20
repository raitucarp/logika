import * as THREE from "three";
import { makeBlock, makeRisoMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { BIN_HEIGHT, sackY, type Mill } from "./layout";
import { hitBox, label } from "./sprites";

/**
 * The mill's clickable pieces: a bin on the loft holding one sack of padi
 * (an argument), a woven bakul on the floor (a value) that fills with rice,
 * and a sealed mill house whose gears nobody can see. Each piece bounces
 * when used and lifts a little under the pointer.
 */

export const WOOD = "#7a4b2a";
export const WOOD_LIGHT = "#b98a5a";
export const BURLAP = "#c9a46a";
export const RICE = "#f3ecd8";
const WOVEN = "#c8964a";

export interface Piece {
  readonly group: THREE.Group;
  readonly bump: () => void;
  readonly setHot: (isOn: boolean) => void;
  readonly tick: (deltaSeconds: number) => void;
}

/** Shared bounce and hover lift for a piece whose visible body is `body`. */
function bouncy(group: THREE.Group, body: THREE.Object3D): Piece {
  const { position } = body;
  const life = { age: 9, isHot: false };
  return {
    group,
    bump: () => (life.age = 0),
    setHot: (isOn) => (life.isHot = isOn),
    tick: (deltaSeconds) => {
      life.age += deltaSeconds;
      const hop = Math.sin(Math.min(life.age * 9, Math.PI)) * 0.14 * Math.exp(-life.age * 2);
      const lift = life.isHot ? 0.06 : 0;
      position.y += (hop + lift - position.y) * (1 - Math.exp(-deltaSeconds * 14));
    },
  };
}

/** A sack of padi tied at the neck, origin at its base. */
export function makeSack(palette: GamePalette) {
  const group = new THREE.Group();
  const bag = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.25, 0.36, 10),
    makeRisoMaterial({ color: BURLAP, halftone: 0.45 })
  );
  bag.position.y = 0.18;
  const neck = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    makeRisoMaterial({ color: BURLAP, halftone: 0.45 })
  );
  neck.position.y = 0.4;
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 14), makeRisoMaterial({ color: palette.soga }));
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.36;
  group.add(bag, neck, tie);
  return shadowed(group);
}

/** A bin (wooden hopper) on the loft with its sack and name tag. */
export function makeBin(id: string, palette: GamePalette, mill: Mill, labelY: number, labelSize: number) {
  const { loft } = mill;
  const { ink, paper, soga } = palette;
  const group = pickable(new THREE.Group(), { sack: id });
  const body = new THREE.Group();
  const hopper = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.44, 0.24, BIN_HEIGHT, 4),
      makeRisoMaterial({ color: WOOD_LIGHT, halftone: 0.35 })
    )
  );
  hopper.rotation.y = Math.PI / 4;
  hopper.position.y = loft + BIN_HEIGHT / 2;
  const sack = makeSack(palette);
  sack.position.y = sackY(mill);
  body.add(hopper, sack);
  const options = { color: ink, background: paper, border: soga, size: labelSize };
  const tag = pickable(label(id, options), { sack: id });
  tag.position.y = labelY;
  tag.userData.text = id;
  const hit = hitBox(0.98, BIN_HEIGHT + 0.7, 0.98);
  hit.position.y += loft;
  group.add(body, tag, hit);
  return { ...bouncy(group, body), sack, tag, options };
}

/** A woven bakul on the mill floor, its rice mound hidden until it fills, its tag in front. */
export function makeBasket(id: string, palette: GamePalette, labelY: number, labelZ: number, labelSize: number) {
  const { paper, nila, ink } = palette;
  const group = pickable(new THREE.Group(), { basket: id });
  const body = new THREE.Group();
  const weave = makeRisoMaterial({ color: WOVEN, halftone: 0.55 });
  weave.side = THREE.DoubleSide;
  const wall = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.36, 14, 1, true), weave));
  wall.position.y = 0.18;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), weave);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.02;
  const rim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 6, 20), makeRisoMaterial({ color: WOOD })));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    makeRisoMaterial({ color: RICE, halftone: 0.2 })
  );
  mound.position.y = 0.3;
  mound.scale.set(1, 0.001, 1);
  body.add(wall, floor, rim, mound);
  const tag = pickable(label(id, { color: paper, background: nila, border: ink, size: labelSize }), { basket: id });
  tag.position.set(0, labelY, labelZ);
  group.add(body, tag, hitBox(1, 0.9, 1));
  return { ...bouncy(group, body), mound, tag };
}

/** A sealed mill house: shut doors, a pointed roof, a spout in front and its name sign. */
export function makeHouse(index: number, sign: string, palette: GamePalette, signSize: number) {
  const { clay, soga, paper, ink, gold } = palette;
  const group = pickable(new THREE.Group(), { house: index });
  const body = new THREE.Group();
  const walls = makeBlock(1.4, 0.95, 1.0, { color: index === 1 ? clay : WOOD_LIGHT, halftone: 0.4 }, 0.06);
  const roof = shadowed(
    new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.62, 4), makeRisoMaterial({ color: soga, halftone: 0.35 }))
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 1.3;
  const door = makeBlock(0.5, 0.6, 0.06, { color: WOOD, halftone: 0.3 }, 0.03);
  door.position.set(0, 0, 0.5);
  const spout = makeBlock(0.3, 0.12, 0.45, { color: WOOD, halftone: 0.3 }, 0.03);
  spout.position.set(0.45, 0.35, 0.62);
  body.add(walls, roof, door, spout);
  const tag = pickable(label(sign, { color: paper, background: ink, border: gold, size: signSize }), { house: index });
  tag.position.set(0, 1.8, 0.3);
  group.add(body, tag, hitBox(1.5, 1.7, 1.2));
  return { ...bouncy(group, body), tag, spout: new THREE.Vector3(0.45, 0.5, 0.85) };
}
