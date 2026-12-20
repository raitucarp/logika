import * as THREE from "three";
import { match } from "ts-pattern";
import { pickable, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { NUMBER_Y } from "./plan";
import { dropObject, label } from "./sprites";
import type { Pan } from "./types";
import { constant } from "lodash-es";
import type { PanKit } from "./pan-kit";
/** Height of the brine surface: below the dikes between pans (their tops are at 0.02). */
export const BRINE_Y = -0.035;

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
  readonly setNumber: (tallyNumber: number | null) => void;
  readonly setClue: (text: string | null) => void;
  readonly setLane: (isOn: boolean) => void;
  readonly setFlag: (isOn: boolean) => void;
  readonly tick: (deltaSeconds: number) => void;
}

interface PanPieceHeld {
  number: number | null;
  numberSprite: THREE.Sprite | null;
  clueText: string | null;
  clue: THREE.Sprite | null;
  grow: number;
  heapHeight: number;
  time: number;
  isLane: boolean;
}

export function makePanPiece(pan: Pan, key: string, kit: PanKit, palette: GamePalette, numberSize: number): PanPiece {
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
  const held: PanPieceHeld = {
    number: null,
    numberSprite: null,
    clueText: null,
    clue: null,
    grow: 0,
    heapHeight: 0,
    time: 9,
    isLane: false,
  };
  /** Raked: white crust; in the lane being raked: gold water; otherwise brine. */
  const paint = () =>
    (brine.material = match(held)
      .when(constant(held.number !== null), constant(crust))
      .when(constant(held.isLane), constant(lane))
      .otherwise(constant(kit.brine)));

  const setNumber = (tallyNumber: number | null) => {
    if (tallyNumber === held.number) return;
    if (held.numberSprite) dropObject(held.numberSprite);
    held.numberSprite = null;
    held.number = tallyNumber;
    heap.visible = tallyNumber !== null;
    held.grow = tallyNumber === null ? 0 : 1;
    paint();
    if (tallyNumber === null) {
      held.heapHeight = 0;
      return heap.scale.set(1, 0.001, 1);
    }
    held.time = 0;
    const sprite = label(String(tallyNumber), { color: ink, background: paper, border: ink, size: numberSize });
    sprite.position.y = NUMBER_Y;
    held.numberSprite = sprite;
    group.add(sprite);
  };

  const setClue = (text: string | null) => {
    if (text === held.clueText) return;
    if (held.clue) dropObject(held.clue);
    held.clue = null;
    held.clueText = text;
    if (text === null) return;
    const sprite = label(text, { color: nila, size: numberSize });
    sprite.position.y = 0.16;
    held.clue = sprite;
    group.add(sprite);
  };

  const tick = (deltaSeconds: number) => {
    held.time += deltaSeconds;
    const pop = Math.sin(Math.min(held.time * 7, Math.PI)) * 0.35 * Math.exp(-held.time * 3);
    held.heapHeight += (held.grow - held.heapHeight) * (1 - Math.exp(-deltaSeconds * 9));
    heap.scale.set(1 + pop * 0.4, Math.max(0.001, held.heapHeight * (1 + pop)), 1 + pop * 0.4);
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
