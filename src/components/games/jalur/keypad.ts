import * as THREE from "three";
import { map } from "lodash-es";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { KEY_COLS, SIZE, type Plan } from "./plan";
import { hitBox, label, scaleText } from "./sprites";
import type { Labels } from "./types";

/**
 * The keypad in front of Sari's board: a row of helper keys (halve, divide
 * by three, add one, "empty seat") with the page keys of the jalur (tall
 * canvases), and two rows of digits with a comma, delete and confirm.
 * Digits answer "which seat?", "suku,urutan" answers "who sits there?",
 * and the helpers do the halving work on the board.
 */

export type KeyId = "half" | "third" | "plus" | "empty" | "prev" | "next" | "comma" | "back" | "ok" | `${number}`;

interface KeyDef {
  id: KeyId;
  row: number;
  col: number;
  span: number;
}

const DIGITS: KeyDef[] = map(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"], (d, i) => ({
  id: d as KeyId,
  row: 1 + Math.floor(i / 5),
  col: i % 5,
  span: 1,
}));

export const KEYS: KeyDef[] = [
  { id: "half", row: 0, col: 0, span: 1 },
  { id: "third", row: 0, col: 1, span: 1 },
  { id: "plus", row: 0, col: 2, span: 1 },
  { id: "empty", row: 0, col: 3, span: 2 },
  { id: "prev", row: 0, col: 5, span: 1 },
  { id: "next", row: 0, col: 6, span: 1 },
  ...DIGITS,
  { id: "comma", row: 1, col: 5, span: 1 },
  { id: "back", row: 1, col: 6, span: 1 },
  { id: "ok", row: 2, col: 5, span: 2 },
];

export function keyText(labels: Labels, id: KeyId): string {
  const words: Record<string, string> = { half: labels.keyHalf, third: labels.keyThird, plus: labels.keyPlus, empty: labels.keyEmpty, prev: labels.pagePrev, next: labels.pageNext, comma: labels.keyComma, back: labels.keyBack, ok: labels.keyOk };
  return words[id] ?? id;
}

function makeKey(def: KeyDef, plan: Plan, palette: GamePalette, labels: Labels) {
  const group = pickable(new THREE.Group(), { key: def.id });
  group.position.set(plan.keyX(def.col, def.span), 0, plan.keyZ(def.row));
  const page = def.id === "prev" || def.id === "next";
  const color = page ? palette.gold : def.row === 0 ? palette.nila : def.id === "ok" ? palette.sage : palette.paperDeep;
  const ink = def.row === 0 || def.id === "ok" ? palette.paper : palette.ink;
  const cap = makeBlock(def.span * plan.kw - 0.08, 0.14, plan.kd - 0.08, { color, halftone: 0.3 }, 0.05);
  const text = label(keyText(labels, def.id), { color: ink, size: SIZE.key });
  text.position.y = 0.2;
  group.add(cap, text, hitBox(def.span * plan.kw, 0.5, plan.kd));
  const life = { press: 9, hot: false };
  return {
    def,
    group,
    setEnabled: (on: boolean) => {
      (cap.material as THREE.MeshStandardMaterial).color.set(on ? color : palette.inkSoft);
      text.material.opacity = on ? 1 : 0.45;
    },
    setHot: (on: boolean) => (life.hot = on),
    press: () => (life.press = 0),
    tick: (dt: number) => {
      life.press += dt;
      const down = Math.sin(Math.min(life.press * 12, Math.PI)) * 0.08 + (life.hot ? 0.03 : 0);
      cap.position.y += (-down - cap.position.y) * (1 - Math.exp(-dt * 20));
    },
  };
}

export type Key = ReturnType<typeof makeKey>;

export function makeKeypad(plan: Plan, palette: GamePalette, labels: Labels) {
  const group = new THREE.Group();
  const keys = map(KEYS, (def) => makeKey(def, plan, palette, labels));
  const z0 = plan.keyZ(0) - plan.kd / 2;
  const depth = plan.keyZ(2) + plan.kd / 2 - z0;
  const base = makeBlock(KEY_COLS * plan.kw + 0.2, 0.08, depth + 0.16, { color: "#7a4a2a", halftone: 0.35 }, 0.05);
  base.position.set(plan.desk.x, -0.06, z0 + depth / 2);
  group.add(base, ...map(keys, "group"));
  scaleText(group, plan.k);
  const byId = new Map(map(keys, (k) => [k.def.id, k]));
  const tick = (dt: number) => keys.forEach((k) => k.tick(dt));
  return { group, keys, byId, tick };
}

export type Keypad = ReturnType<typeof makeKeypad>;
