import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, makeFigure, makeRisoMaterial, makeTree, makeWaterMaterial, shadowed } from "../engine";
import type { GamePalette } from "../engine";
import { worldOf } from "./geometry";
import type { Specification } from "./types";
import { addAll } from "@/lib/three-add";

interface CreateBoatInput {
  colours: readonly [string, string, string];
  at: readonly [-4.2, number] | readonly [number, -4.6];
  turn: number;
}

type Index = 0 | 1 | 2 | 3;

/**
 * Muncar harbour around the floor (never framed by the camera): the Bali
 * Strait lapping at the quay edges, two brightly painted slerek boats at
 * anchor, Mbah Sumi at her tally desk with a ledger and a stack of baskets
 * beside the left edge, Juragan Haris on the quay by the right edge, and
 * coconut palms behind the hall.
 */

const BASKET = "#3f7fa0";

function slerek(colours: string[], palette: GamePalette) {
  const group = new THREE.Group();
  const hull = makeBlock(0.9, 0.35, 3.2, { color: colours[0], halftone: 0.35 }, 0.25);
  const stripe = makeBlock(0.94, 0.1, 3.0, { color: colours[1], halftone: 0.25 }, 0.05);
  stripe.position.y = 0.28;
  const bowGeometry = new THREE.ConeGeometry(0.12, 1.0, 6);
  const bowMaterial = makeRisoMaterial({ color: colours[2], halftone: 0.3 });
  const createBow = (z: number) => {
    const mesh = shadowed(new THREE.Mesh(bowGeometry, bowMaterial));
    mesh.position.set(0, 0.7, z);
    return mesh;
  };
  const bows = map([1.45, -1.45], createBow);
  const mast = shadowed(
    new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 6), makeRisoMaterial({ color: palette.ink }))
  );
  mast.position.y = 0.95;
  addAll(group, hull, stripe, ...bows, mast);
  return group;
}

export function buildScenery(specification: Specification, palette: GamePalette) {
  const { nila, soga, gold, paper, clay, paperDeep, sage } = palette;
  const { columns, rows } = specification;
  const group = new THREE.Group();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), makeWaterMaterial(nila, palette.water, 1));
  water.rotation.x = -Math.PI / 2;
  water.position.copy(worldOf([columns / 2 - 6, rows / 2 - 6], -0.32));
  const createBoat = ({ colours, at, turn }: CreateBoatInput) => {
    const boat = slerek([...colours], palette);
    boat.position.copy(worldOf(at, -0.25));
    boat.rotation.y = turn;
    return boat;
  };

  const boats = map(
    [
      { at: [-4.2, rows * 0.45], turn: 0, colours: [soga, gold, nila] },
      { at: [columns * 0.75, -4.6], turn: Math.PI / 2, colours: [nila, paper, soga] },
    ] as const,
    createBoat
  );

  const desk = makeBlock(0.7, 0.45, 0.5, { color: "#7b4a2c", halftone: 0.35 }, 0.04);
  desk.position.copy(worldOf([-2.3, rows - 2.6], -0.3));
  const ledger = makeBlock(0.36, 0.05, 0.26, { color: paper, halftone: 0.15 }, 0.02);
  ledger.position.copy(worldOf([-2.3, rows - 2.6], 0.17));
  const sumi = makeFigure(clay, paperDeep);
  sumi.position.copy(worldOf([-2.9, rows - 2.2], -0.3));
  const haris = makeFigure(palette.ink, gold);
  haris.position.copy(worldOf([columns - 1.2, -2.5], -0.25));
  const createBasket = (index: number) => {
    const block = makeBlock(0.5, 0.3, 0.5, { color: BASKET, halftone: 0.35 }, 0.05);
    block.position.copy(worldOf([-2.4 - (index % 2) * 0.1, rows - 1.4 + (index % 2) * 0.1], -0.3 + index * 0.3));
    return block;
  };
  const baskets = map([0, 1, 2], createBasket);
  const deck = makeBlock(2.4, 0.15, 2.2, { color: "#9c7048", halftone: 0.35 }, 0.06);
  deck.position.copy(worldOf([-2.6, rows - 2.2], -0.42));
  const createPalm = (
    entry: readonly [number, number] | readonly [number, -1.5] | readonly [-1.5, number],
    index: Index
  ) => {
    const tree = makeTree(sage, "#5e3720", 1.6 + (index % 2) * 0.4);
    tree.position.copy(worldOf(entry));
    return tree;
  };
  const palms = map(
    [
      [columns + 3.5, -1.5],
      [-1.5, rows + 3.5],
      [columns + 3.2, rows + 1],
      [columns + 1, rows + 3.2],
    ] as const,
    createPalm
  );
  addAll(group, water, ...boats, deck, desk, ledger, sumi, haris, ...baskets, ...palms);

  const tick = (elapsed: number) => {
    const rockBoat = ({ position, rotation }: THREE.Group, index: number) => {
      position.y = -0.25 + Math.sin(elapsed * 1.2 + index * 2) * 0.05;
      rotation.z = Math.sin(elapsed * 0.9 + index) * 0.03;
    };
    boats.forEach(rockBoat);
    sumi.rotation.y = 0.8 + Math.sin(elapsed * 0.5) * 0.3;
    haris.rotation.y = 2.4 + Math.sin(elapsed * 0.7 + 1) * 0.4;
  };
  return { group, tick, sumi, haris };
}
