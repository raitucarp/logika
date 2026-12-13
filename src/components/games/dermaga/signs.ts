import * as THREE from "three";
import { flatMap } from "lodash-es";
import { EASE, makeBlock } from "../engine";
import { SIGN_STEP, SIGN_Y } from "./depot";
import { activeDepots } from "./rules";
import { TALL, legend, zAtScreen } from "./tall";
import { sizeText } from "./text";
import type { World } from "./types";

const LAND_SIZE = 0.3;

/** Wooden board under the portrait list of signs (hidden in landscape). */
export function makeSignBoard(count: number) {
  const span = legend(count);
  const back = zAtScreen(span.top + TALL.pad);
  const front = zAtScreen(span.bottom - TALL.pad);
  const board = makeBlock(TALL.right - TALL.left + 0.2, 0.06, front - back, { color: "#8a5e3c", halftone: 0.35 }, 0.08);
  board.position.set((TALL.left + TALL.right) / 2, -0.09, (back + front) / 2);
  return board;
}

/**
 * Hang every sign where the current layout wants it. Landscape: stacked
 * above its warehouse (joined signs above their host's). Portrait: one line
 * each on the sign board, in warehouse order, a joined sign indented right
 * under its host's. `animate` slides them there (after a join).
 */
export function placeSigns(w: World, animate: boolean) {
  const lines = flatMap(activeDepots(w.depots), (depot) => depot.signs.map((sign, k) => ({ depot, sign, k })));
  const span = legend(w.depots.length);
  lines.forEach(({ depot, sign, k }, j) => {
    const parent = w.tall ? w.stage.root : depot.group;
    if (sign.parent !== parent) {
      if (animate) parent.attach(sign);
      else parent.add(sign);
    }
    sizeText(sign, w.tall ? TALL.size.sign : LAND_SIZE);
    const left = TALL.left + TALL.pad + (k > 0 ? TALL.indent : 0);
    const target = w.tall
      ? new THREE.Vector3(left + sign.scale.x / 2, 0, zAtScreen(span.lineY(j)))
      : new THREE.Vector3(0, SIGN_Y + k * SIGN_STEP, 0);
    if (animate) w.tw.to(sign.position, { x: target.x, y: target.y, z: target.z }, 0.7, EASE.outBack);
    else sign.position.copy(target);
  });
}
