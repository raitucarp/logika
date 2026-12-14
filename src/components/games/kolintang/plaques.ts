import * as THREE from "three";
import { map, range } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { SIGN_Y, SIZE, type Plan } from "./plan";
import { hitBox, label, retext } from "./sprites";

/**
 * The plaques beside the array: carved wooden tiles to strike like the
 * keys of a kolintang, each carrying a choice (a value for the counter-card)
 * or an answer to Rio. Above them stands a sign saying whose turn it is.
 * A plaque answered wrong turns clay red and stays down.
 */

const WOOD = "#7a4a2a";
export const PLAQUE = { plain: "#f4e6c6", good: "#a9cf9a", bad: "#e3a08f", hot: "#f0cf86" };
export type PlaqueLook = keyof typeof PLAQUE;

function makePlaque(m: number, plan: Plan, palette: GamePalette) {
  const group = pickable(new THREE.Group(), { plaque: m });
  group.position.set(plan.colX, 0, plan.plaqueZ(m));
  const base = makeBlock(plan.plaqueW, 0.1, plan.pd * 0.72, { color: WOOD, halftone: 0.35 }, 0.05);
  const top = makeBlock(plan.plaqueW - 0.12, 0.08, plan.pd * 0.6, { color: PLAQUE.plain, halftone: 0.25 }, 0.04);
  top.position.y = 0.1;
  const style = { color: palette.ink, size: SIZE.plaque };
  const text = label(" ", style);
  text.position.y = SIGN_Y;
  // A low hit box: a tall one would reach over the plaque behind it on screen.
  group.add(base, top, text, hitBox(plan.plaqueW + 0.1, 0.22, plan.pd * 0.95));
  const shown = { text: "", look: "plain" as PlaqueLook };
  const life = { t: 9, lift: 0 };
  return {
    group,
    set: (t: string, look: PlaqueLook) => {
      group.visible = t !== "";
      if (t !== shown.text && t !== "") retext(text, t, style);
      shown.text = t;
      if (look === shown.look) return;
      shown.look = look;
      (top.material as THREE.MeshStandardMaterial).color.set(PLAQUE[look]);
    },
    strike: () => (life.t = 0),
    tick: (dt: number, hot: boolean) => {
      life.t += dt;
      const dip = -Math.sin(Math.min(life.t * 9, Math.PI)) * 0.06;
      life.lift += ((hot ? 0.05 : 0) - life.lift) * (1 - Math.exp(-dt * 12));
      top.position.y = 0.1 + dip + life.lift;
    },
  };
}

export type Plaque = ReturnType<typeof makePlaque>;

export function makePlaques(count: number, plan: Plan, palette: GamePalette) {
  const group = new THREE.Group();
  const plaques = map(range(count), (m) => makePlaque(m, plan, palette));
  const board = makeBlock(plan.plaqueW + 0.2, 0.12, plan.pd * 0.7, { color: palette.nila, halftone: 0.35 }, 0.05);
  board.position.set(plan.colX, -0.02, plan.signZ);
  const signStyle = { color: palette.paper, background: palette.nila, border: palette.gold, size: SIZE.sign };
  const sign = label(" ", signStyle);
  sign.position.set(plan.colX, SIGN_Y, plan.signZ);
  group.add(board, sign, ...map(plaques, "group"));
  const shown = { sign: "" };
  return {
    group,
    plaques,
    setSign: (t: string) => {
      if (t === shown.sign) return;
      shown.sign = t;
      retext(sign, t, signStyle);
    },
  };
}

export type Plaques = ReturnType<typeof makePlaques>;
