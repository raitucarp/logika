import * as THREE from "three";
import { flatMap, max } from "lodash-es";
import { EASE, makeBlock } from "../engine";
import { SCREEN_DROP, SCREEN_RISE, PLAN, board, zAtScreen } from "./plan";
import { activeDepots } from "./rules";
import { sizeText } from "./text";
import type { World, Depot } from "./types";

interface HangSignInput {
  sign: THREE.Sprite;
  index: number;
}

const THICK = 0.08;

/** Wooden sign board: a unit block that `placeBoard` stretches to fit. */
export const makeSignBoard = () => makeBlock(1, 1, 1, { color: "#8a5e3c", halftone: 0.35 }, 0.02);

const readSignX = (sign: THREE.Sprite) => sizeText(sign, PLAN.size.sign).scale.x;
const measureDepotSigns = (depot: Depot) => depot.signs.map(readSignX);

/** Widest sign line at text factor 1. */
export const longestSign = ({ depots }: World) => max(flatMap(depots, measureDepotSigns)) ?? 0;

/** Lay the board flat above the row (tall screens) or stand it right of the harbour (wide screens). */
export function placeBoard(world: World) {
  const signBoard = board(world.plan);
  const mesh = world.scene.board;
  const back = zAtScreen(signBoard.top);
  if (world.plan.isWide) {
    mesh.scale.set(signBoard.width, (signBoard.top - signBoard.bottom) / SCREEN_RISE, THICK);
    mesh.position.set(signBoard.x0 + signBoard.width / 2, 0, PLAN.standZ - THICK / 2);
  } else {
    mesh.scale.set(signBoard.width, 0.06, zAtScreen(signBoard.bottom) - back);
    mesh.position.set(signBoard.x0 + signBoard.width / 2, -0.09, (back + zAtScreen(signBoard.bottom)) / 2);
  }
}

/** Root-local point shown at screen height `sy` on the board's face. */
const onBoard = ({ plan }: World, x: number, screenY: number) =>
  plan.isWide
    ? new THREE.Vector3(x, (screenY + SCREEN_DROP * (PLAN.standZ + 0.05)) / SCREEN_RISE, PLAN.standZ + 0.05)
    : new THREE.Vector3(x, 0, zAtScreen(screenY));

const createSignLine = (sign: THREE.Sprite, index: number) => ({ sign, index });
const createLine = (depot: Depot) => depot.signs.map(createSignLine);

/**
 * Hang every sign on the board: one line each, in warehouse order, a joined
 * sign indented right under its host's. `animate` slides them there (after
 * a join).
 */
export function placeSigns(world: World, shouldAnimate: boolean) {
  const { depots, stage, tween } = world;
  const lines = flatMap(activeDepots(depots), createLine);
  const signBoard = board(world.plan);
  const hangSign = ({ sign, index: otherIndex }: HangSignInput, index: number) => {
    if (sign.parent !== stage.root) stage.root.add(sign);
    sizeText(sign, PLAN.size.sign * world.plan.textFactor);
    const target = onBoard(
      world,
      signBoard.x0 + PLAN.pad + (otherIndex > 0 ? PLAN.indent : 0) + sign.scale.x / 2,
      signBoard.lineY(index)
    );
    if (shouldAnimate) tween.to(sign.position, { x: target.x, y: target.y, z: target.z }, 0.7, EASE.outBack);
    else sign.position.copy(target);
  };
  lines.forEach(hangSign);
}
