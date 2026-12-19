import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { GamePalette } from "../engine";
import { buildBoard } from "./board";
import { buildDock } from "./dock";
import { fromScreen } from "./layout";
import type { Plan } from "./plan";
import type { Labels, Spec } from "./types";

/** Height of the board sprites: high enough to stay in front of the whole bay. */
const FLOAT_Y = 2;

/**
 * The shore board: clue lines, then the tool and hold rows, floating at the
 * screen spots `plan.ts` chose (a column beside the net or a block under it).
 */
export function buildShore(spec: Spec, labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  const board = buildBoard(spec, labels, palette);
  const dock = buildDock(spec, labels, palette);
  const sprites = [...board.sprites, ...dock.sprites];
  forEach(sprites, (sprite) => group.add(sprite));

  const place = ({ spots }: Plan) => forEach(spots, ({ sprite, sx, sy }) => sprite.position.copy(fromScreen(sx, sy, FLOAT_Y)));

  const parts = { title: board.title, lines: map(board.lines, "sprite"), tools: dock.rows };
  return { group, board, dock, sprites, parts, place };
}
