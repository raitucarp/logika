import * as THREE from "three";
import { flatMap, max } from "lodash-es";
import { EASE, makeBlock } from "../engine";
import { C, E, PLAN, board, zAtScreen } from "./plan";
import { activeDepots } from "./rules";
import { sizeText } from "./text";
import type { World } from "./types";

const THICK = 0.08;

/** Wooden sign board: a unit block that `placeBoard` stretches to fit. */
export const makeSignBoard = () => makeBlock(1, 1, 1, { color: "#8a5e3c", halftone: 0.35 }, 0.02);

/** Widest sign line at text factor 1. */
export const longestSign = ({ depots }: World) =>
  max(flatMap(depots, (depot) => depot.signs.map((sign) => sizeText(sign, PLAN.size.sign).scale.x))) ?? 0;

/** Lay the board flat above the row (tall screens) or stand it right of the harbour (wide screens). */
export function placeBoard(world: World) {
  const b = board(world.plan);
  const mesh = world.scene.board;
  const back = zAtScreen(b.top);
  if (world.plan.isWide) {
    mesh.scale.set(b.width, (b.top - b.bottom) / E, THICK);
    mesh.position.set(b.x0 + b.width / 2, 0, PLAN.standZ - THICK / 2);
  } else {
    mesh.scale.set(b.width, 0.06, zAtScreen(b.bottom) - back);
    mesh.position.set(b.x0 + b.width / 2, -0.09, (back + zAtScreen(b.bottom)) / 2);
  }
}

/** Root-local point shown at screen height `sy` on the board's face. */
const onBoard = ({ plan }: World, x: number, sy: number) =>
  plan.isWide ? new THREE.Vector3(x, (sy + C * (PLAN.standZ + 0.05)) / E, PLAN.standZ + 0.05) : new THREE.Vector3(x, 0, zAtScreen(sy));

/**
 * Hang every sign on the board: one line each, in warehouse order, a joined
 * sign indented right under its host's. `animate` slides them there (after
 * a join).
 */
export function placeSigns(world: World, shouldAnimate: boolean) {
  const { depots, stage, tw } = world;
  const lines = flatMap(activeDepots(depots), (depot) => depot.signs.map((sign, index) => ({ sign, k: index })));
  const b = board(world.plan);
  lines.forEach(({ sign, k }, index) => {
    if (sign.parent !== stage.root) stage.root.add(sign);
    sizeText(sign, PLAN.size.sign * world.plan.f);
    const target = onBoard(world, b.x0 + PLAN.pad + (k > 0 ? PLAN.indent : 0) + sign.scale.x / 2, b.lineY(index));
    if (shouldAnimate) tw.to(sign.position, { x: target.x, y: target.y, z: target.z }, 0.7, EASE.outBack);
    else sign.position.copy(target);
  });
}
