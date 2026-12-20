import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIGN_Y, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * The plaques beside the table: lacquered boards like the ones a palang
 * pintu procession carries, each holding a clue (sealed with red wax until
 * opened), an answer to Mpok Romlah, a list card or a riddle answer. Above
 * them stands a sign saying what to do now. A plaque answered wrong turns
 * clay red and stays down; a sealed one is dark blue.
 */

const WOOD = "#6b4127";
export const PLAQUE = {
  plain: "#f4e6c6",
  sealed: "#9fb7c9",
  good: "#a9cf9a",
  bad: "#e3a08f",
  hot: "#f0cf86",
  glow: "#f6dc8c",
  dim: "#d6cdbb",
};
export type PlaqueLook = keyof typeof PLAQUE;

interface ShownState {
  text: string;
  look: PlaqueLook;
}

function makePlaque(plaqueIndex: number, plan: Plan, palette: GamePalette) {
  const { plaqueX, plaqueZ, plaqueWidth, plaqueDepth } = plan;
  const group = pickable(new THREE.Group(), { plaque: plaqueIndex });
  group.position.set(plaqueX(plaqueIndex), 0, plaqueZ(plaqueIndex));
  const base = makeBlock(plaqueWidth, 0.1, plaqueDepth * 0.72, { color: WOOD, halftone: 0.35 }, 0.05);
  const top = makeBlock(plaqueWidth - 0.12, 0.08, plaqueDepth * 0.6, { color: PLAQUE.plain, halftone: 0.25 }, 0.04);
  top.position.y = 0.1;
  const style = { color: palette.ink, size: SIZE.plaque };
  const text = label(" ", style);
  text.position.y = SIGN_Y;
  // A low hit box: a tall one would reach over the plaque behind it on screen.
  group.add(base, top, text, hitBox(plaqueWidth + 0.1, 0.22, plaqueDepth * 0.95));
  const shown: ShownState = { text: "", look: "plain" };
  const life = { age: 9, lift: 0 };
  return {
    group,
    set: (caption: string, look: PlaqueLook) => {
      group.visible = caption !== "";
      if (caption !== shown.text && caption !== "") retext(text, caption, style);
      shown.text = caption;
      if (look === shown.look) return;
      shown.look = look;
      top.material.color.set(PLAQUE[look]);
    },
    strike: () => (life.age = 0),
    tick: (deltaSeconds: number, isHot: boolean) => {
      life.age += deltaSeconds;
      const dip = -Math.sin(Math.min(life.age * 9, Math.PI)) * 0.06;
      life.lift += ((isHot ? 0.05 : 0) - life.lift) * (1 - Math.exp(-deltaSeconds * 12));
      top.position.y = 0.1 + dip + life.lift;
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;

export function makePlaques(count: number, plan: Plan, palette: GamePalette) {
  const { nila, paper, gold } = palette;
  const { columnsWidth, plaqueDepth, columnX, signZ } = plan;
  const group = new THREE.Group();
  const createPlaque = (index: number) => makePlaque(index, plan, palette);
  const plaques = map(range(count), createPlaque);
  const board = makeBlock(columnsWidth + 0.2, 0.12, plaqueDepth * 0.7, { color: nila, halftone: 0.35 }, 0.05);
  board.position.set(columnX, -0.02, signZ);
  const signStyle = { color: paper, background: nila, border: gold, size: SIZE.sign };
  const sign = label(" ", signStyle);
  sign.position.set(columnX, SIGN_Y, signZ);
  group.add(board, sign, ...map(plaques, "group"));
  const shown = { sign: "" };
  return {
    group,
    plaques,
    setSign: (text: string) => {
      if (text === shown.sign) return;
      shown.sign = text;
      retext(sign, text, signStyle);
    },
  };
}

export type Plaques = ReturnType<typeof makePlaques>;
