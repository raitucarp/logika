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
  spots: Spots;
  ui: number;
}

export function createPrompt(root: THREE.Object3D, palette: GamePalette, mode: Mode, gongSign: THREE.Sprite | null) {
  const shown = { group: null as THREE.Group | null, text: "", onGong: false };
  const height = () => TEXT.sign * mode.ui * LIFT;
  const step = () => height() * 1.08;

  /** The text as plate lines: one line, or two when a portrait plate would be too wide. */
  const lines = (text: string, bg: string, fg: string) => {
    const one = signSprite(text, palette, bg, fg, TEXT.sign, mode.ui);
    if (!mode.spots.portrait || one.scale.x <= PLATE_MAX) return [one];
    disposeSprite(one);
    return map(halves(text), (t) => signSprite(t, palette, bg, fg, TEXT.sign, mode.ui));
  };

  const set = (text: string, onGong: boolean) => {
    if (shown.group) {
      shown.group.removeFromParent();
      shown.group.traverse((o) => o instanceof THREE.Sprite && disposeSprite(o));
    }
    Object.assign(shown, { text, onGong });
    const gong = onGong && !mode.spots.portrait;
    const sprites = lines(text, gong ? palette.nila : palette.paper, gong ? palette.paper : palette.ink);
    // Lines stack upward from the board point, so a second line never reaches the scribes below.
    sprites.forEach((s, i) => (s.position.y = (sprites.length - 1 - i) * step()));
    const group = new THREE.Group();
    addAll(group, ...sprites);
    group.position.copy(gong ? mode.spots.gong.clone().setY(mode.spots.gongSignY) : mode.spots.board);
    root.add(group);
    shown.group = group;
    if (gongSign) gongSign.visible = !gong;
  };

  /** Rebuilds the current text after a layout change. */
  const redo = () => shown.group && set(shown.text, shown.onGong);

  /** World points enclosing the widest and tallest plate any of `texts` would need. */
  const room = (texts: string[]) => {
    const sizes = map(texts, (t) => {
      const sprites = lines(t, palette.paper, palette.ink);
      const size = { w: max(map(sprites, (s) => s.scale.x)) ?? 0, n: sprites.length };
      sprites.forEach(disposeSprite);
      return size;
    });
    const half = (max(map(sizes, "w")) ?? 0) / 2;
    const top = ((max(map(sizes, "n")) ?? 1) - 1) * step() + height() / 2;
    const { board } = mode.spots;
    return map(
      [
        [-half, top],
        [half, -height() / 2],
      ],
      ([sx, dy]) => board.clone().add(at(0, sx * Math.SQRT2, dy))
    );
  };

  return { set, redo, room };
}
