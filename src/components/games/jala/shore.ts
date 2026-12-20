import * as THREE from "three";
import { forEach, map } from "lodash-es";
import type { GamePalette } from "../engine";
import { buildBoard } from "./board";
import { buildDock } from "./dock";
import { fromScreen } from "./layout";
import type { Plan, Spot } from "./plan";
import type { Labels, Specification } from "./types";

/** Height of the board sprites: high enough to stay in front of the whole bay. */
const FLOAT_Y = 2;

const copyPosition = ({ sprite, screenX, screenY }: Spot) =>
  sprite.position.copy(fromScreen(screenX, screenY, FLOAT_Y));

/**
 * The shore board: clue lines, then the tool and hold rows, floating at the
 * screen spots `plan.ts` chose (a column beside the net or a block under it).
 */
export function buildShore(specification: Specification, labels: Labels, palette: GamePalette) {
  const group = new THREE.Group();
  const board = buildBoard(specification, labels, palette);
  const dock = buildDock(specification, labels, palette);
  const sprites = [...board.sprites, ...dock.sprites];
  const addSprite = (sprite: THREE.Sprite) => group.add(sprite);
  forEach(sprites, addSprite);

  const place = ({ spots }: Plan) => forEach(spots, copyPosition);

  const parts = { title: board.title, lines: map(board.lines, "sprite"), tools: dock.rows };
  return { group, board, dock, sprites, parts, place };
}
