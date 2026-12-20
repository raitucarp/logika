import * as THREE from "three";
import { map, max } from "lodash-es";
import type { GamePalette } from "../engine";
import { halves, LIFT, signSprite } from "./signs";
import { at, TEXT, type Spots } from "./layout";
import { disposeSprite } from "./tokens";
import { addAll } from "@/lib/three-add";

/**
 * The order board. On wide canvases it hangs on the gate for courier work
 * and replaces the gong's sign for sentences; on portrait phones it is a
 * plate above the scribes for every task, wrapped onto two lines when long.
 */

/** Widest line a portrait plate may use (world units). */
const PLATE_MAX = 7;

interface Mode {
  readonly spots: Spots;
  readonly ui: number;
}

interface ShownState {
  group: THREE.Group | null;
  text: string;
  isOnGong: boolean;
}

const disposeSpriteNode = (node: THREE.Object3D) => node instanceof THREE.Sprite && disposeSprite(node);
const readSpriteX = ({ scale }: THREE.Sprite) => scale.x;

export function createPrompt(root: THREE.Object3D, palette: GamePalette, mode: Mode, gongSign: THREE.Sprite | null) {
  const { spots } = mode;
  const { nila, paper, ink } = palette;
  const shown: ShownState = { group: null, text: "", isOnGong: false };
  const height = () => TEXT.sign * mode.ui * LIFT;
  const step = () => height() * 1.08;

  /** The text as plate lines: one line, or two when a portrait plate would be too wide. */
  const lines = (text: string, background: string, foreground: string) => {
    const one = signSprite(text, palette, background, foreground, TEXT.sign, mode.ui);
    if (!spots.isPortrait || one.scale.x <= PLATE_MAX) return [one];
    disposeSprite(one);
    const createHalfSign = (half: string) => signSprite(half, palette, background, foreground, TEXT.sign, mode.ui);
    return map(halves(text), createHalfSign);
  };

  const set = (text: string, isOnGong: boolean) => {
    if (shown.group) {
      shown.group.removeFromParent();
      shown.group.traverse(disposeSpriteNode);
    }
    Object.assign(shown, { text, isOnGong });
    const isGong = isOnGong && !spots.isPortrait;
    const sprites = lines(text, isGong ? nila : paper, isGong ? paper : ink);
    const setPositionY = ({ position }: THREE.Sprite, index: number) =>
      (position.y = (sprites.length - 1 - index) * step());
    // Lines stack upward from the board point, so a second line never reaches the scribes below.
    sprites.forEach(setPositionY);
    const group = new THREE.Group();
    addAll(group, ...sprites);
    group.position.copy(isGong ? spots.gong.clone().setY(spots.gongSignY) : spots.board);
    root.add(group);
    shown.group = group;
    if (gongSign) gongSign.visible = !isGong;
  };

  /** Rebuilds the current text after a layout change. */
  const redo = () => shown.group && set(shown.text, shown.isOnGong);

  /** World points enclosing the widest and tallest plate any of `texts` would need. */
  const room = (texts: string[]) => {
    const createSize = (text: string) => {
      const sprites = lines(text, paper, ink);
      const size = { width: max(map(sprites, readSpriteX)) ?? 0, length: sprites.length };
      sprites.forEach(disposeSprite);
      return size;
    };
    const sizes = map(texts, createSize);
    const half = (max(map(sizes, "width")) ?? 0) / 2;
    const top = ((max(map(sizes, "length")) ?? 1) - 1) * step() + height() / 2;
    const { board } = spots;
    const toBoardPoint = ([screenX, deltaY]: number[]) => board.clone().add(at(0, screenX * Math.SQRT2, deltaY));
    return map(
      [
        [-half, top],
        [half, -height() / 2],
      ],
      toBoardPoint
    );
  };

  return { set, redo, room };
}
