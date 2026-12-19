import * as THREE from "three";
import { match } from "ts-pattern";
import { makeRisoMaterial, makeWaterMaterial, pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { PAN } from "./layout";
import { NUM_Y } from "./plan";
import { dropObject, label } from "./sprites";
import type { Pan } from "./types";

/**
 * One salt pan: a square of blue-green brine sunk between low clay dikes
 * (the click target); once Pak Rasyid rakes it the brine turns to a white
 * salt crust and a heap of salt rises; its tally number on a paper badge,
 * Nurul's pencilled number (a plain number in brackets) and Mas Hasan's
 * stake. Brine, heap and stake share their geometry and materials.
 */

export const SALT = "#f7f4ec";
/** Height of the brine surface: below the dikes between pans (their tops are at 0.02). */
export const BRINE_Y = -0.035;

export function makePanKit(palette: GamePalette) {
  const { gold, soga } = palette;
  return {
    plane: new THREE.PlaneGeometry(PAN, PAN),
    brine: makeWaterMaterial("#2f7f86", "#7fbcb4", 1),
    lane: makeWaterMaterial(gold, "#f2dc9a", 1),
    crust: makeRisoMaterial({ color: "#eef0ea", halftone: 0.3, roughness: 0.9 }),
    cone: new THREE.ConeGeometry(0.2, 0.26, 12).translate(0, 0.13, 0),
    salt: makeRisoMaterial({ color: SALT, halftone: 0.2, roughness: 0.95 }),
    pole: new THREE.CylinderGeometry(0.025, 0.03, 0.62, 6),
    cloth: new THREE.BoxGeometry(0.26, 0.16, 0.02),
    wood: makeRisoMaterial({ color: "#6b4426" }),
    red: makeRisoMaterial({ color: soga, halftone: 0.25 }),
  };
}

export type PanKit = ReturnType<typeof makePanKit>;

/** Mas Hasan's stake: a pole with a red cloth, origin at its foot. */
export function makeStake(kit: PanKit) {
  const { wood, red } = kit;
  const flag = new THREE.Group();
  const pole = shadowed(new THREE.Mesh(kit.pole, wood));
  pole.position.y = 0.31;
  const cloth = shadowed(new THREE.Mesh(kit.cloth, red));
  cloth.position.set(0.14, 0.52, 0);
  flag.add(pole, cloth);
  return flag;
}

export interface PanPiece {
  readonly pan: Pan;
  readonly group: THREE.Group;
  readonly brine: THREE.Mesh;
  readonly setNumber: (k: number | null) => void;
  readonly setClue: (text: string | null) => void;
  readonly setLane: (isOn: boolean) => void;
  readonly setFlag: (isOn: boolean) => void;
  readonly tick: (deltaSeconds: number) => void;
}

interface PanPieceHeld {
  number: number | null;
  num: THREE.Sprite | null;
  clueText: string | null;
  clue: THREE.Sprite | null;
  grow: number;
  h: number;
  t: number;
  isLane: boolean;
}

export function makePanPiece(pan: Pan, key: string, kit: PanKit, palette: GamePalette, numSize: number): PanPiece {
  const { ink, paper, nila } = palette;
  const { plane, cone, salt, crust, lane } = kit;
  const group = new THREE.Group();
  const brine = pickable(new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(plane, kit.brine), { pan: key });
  brine.rotation.x = -Math.PI / 2;
  brine.position.y = BRINE_Y;
  brine.receiveShadow = true;
  const heap = shadowed(new THREE.Mesh(cone, salt));
  heap.position.set(0.2, BRINE_Y, -0.2);
  heap.scale.set(1, 0.001, 1);
  heap.visible = false;
  const flag = makeStake(kit);
  flag.position.set(-0.3, 0, -0.3);
  flag.visible = false;
  group.add(brine, heap, flag);
  const held: PanPieceHeld = { number: null, num: null, clueText: null, clue: null, grow: 0, h: 0, t: 9, isLane: false };
  /** Raked: white crust; in the lane being raked: gold water; otherwise brine. */
  const paint = () => (brine.material = match(held)
    .when(() => held.number !== null, () => crust)
    .when(() => held.isLane, () => lane)
    .otherwise(() => kit.brine));

  const setNumber = (k: number | null) => {
    if (k === held.number) return;
    if (held.num) dropObject(held.num);
    held.num = null;
    held.number = k;
    heap.visible = k !== null;
    held.grow = k === null ? 0 : 1;
    paint();
    if (k === null) {
      held.h = 0;
      return heap.scale.set(1, 0.001, 1);
    }
    held.t = 0;
    const sprite = label(String(k), { color: ink, background: paper, border: ink, size: numSize });
    sprite.position.y = NUM_Y;
    held.num = sprite;
    group.add(sprite);
  };

  const setClue = (text: string | null) => {
    if (text === held.clueText) return;
    if (held.clue) dropObject(held.clue);
    held.clue = null;
    held.clueText = text;
    if (text === null) return;
    const sprite = label(text, { color: nila, size: numSize });
    sprite.position.y = 0.16;
    held.clue = sprite;
    group.add(sprite);
  };

  const tick = (deltaSeconds: number) => {
    held.t += deltaSeconds;
    const pop = Math.sin(Math.min(held.t * 7, Math.PI)) * 0.35 * Math.exp(-held.t * 3);
    held.h += (held.grow - held.h) * (1 - Math.exp(-deltaSeconds * 9));
    heap.scale.set(1 + pop * 0.4, Math.max(0.001, held.h * (1 + pop)), 1 + pop * 0.4);
  };

  return {
    pan,
    group,
    brine,
    setNumber,
    setClue,
    setLane: (isOn) => {
      held.isLane = isOn;
      paint();
    },
    setFlag: (isOn) => (flag.visible = isOn),
    tick,
  };
}
