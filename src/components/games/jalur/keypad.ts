import * as THREE from "three";
import { map } from "lodash-es";
import { match } from "ts-pattern";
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
  readonly id: KeyId;
  readonly row: number;
  readonly col: number;
  readonly span: number;
}

const DIGITS: KeyDef[] = map(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"], (d, index) => ({
  id: d as KeyId,
  row: 1 + Math.floor(index / 5),
  col: index % 5,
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
  const { keyHalf, keyThird, keyPlus, keyEmpty, pagePrev, pageNext, keyComma, keyBack, keyOk } = labels;
  const words: Record<string, string> = { half: keyHalf, third: keyThird, plus: keyPlus, empty: keyEmpty, prev: pagePrev, next: pageNext, comma: keyComma, back: keyBack, ok: keyOk };
  return words[id] ?? id;
}

function makeKey(definition: KeyDef, plan: Plan, palette: GamePalette, labels: Labels) {
  const { gold, nila, sage, paperDeep, paper, inkSoft } = palette;
  const { keyX, keyZ, kw, kd } = plan;
  const { id, col, span, row } = definition;
  const group = pickable(new THREE.Group(), { key: id });
  group.position.set(keyX(col, span), 0, keyZ(row));
  const isPage = id === "prev" || id === "next";
  const color = match(isPage)
    .when(() => isPage, () => gold)
    .when(() => row === 0, () => nila)
    .when(() => id === "ok", () => sage)
    .otherwise(() => paperDeep);
  const ink = row === 0 || id === "ok" ? paper : palette.ink;
  const cap = makeBlock(span * kw - 0.08, 0.14, kd - 0.08, { color, halftone: 0.3 }, 0.05);
  const text = label(keyText(labels, id), { color: ink, size: SIZE.key });
  text.position.y = 0.2;
  group.add(cap, text, hitBox(span * kw, 0.5, kd));
  const life = { press: 9, isHot: false };
  return {
    def: definition,
    group,
    setEnabled: (isOn: boolean) => {
      cap.material.color.set(isOn ? color : inkSoft);
      text.material.opacity = isOn ? 1 : 0.45;
    },
    setHot: (isOn: boolean) => (life.isHot = isOn),
    press: () => (life.press = 0),
    tick: (deltaSeconds: number) => {
      life.press += deltaSeconds;
      const down = Math.sin(Math.min(life.press * 12, Math.PI)) * 0.08 + (life.isHot ? 0.03 : 0);
      cap.position.y += (-down - cap.position.y) * (1 - Math.exp(-deltaSeconds * 20));
    },
  };
}

export type Key = ReturnType<typeof makeKey>;

export function makeKeypad(plan: Plan, palette: GamePalette, labels: Labels) {
  const { keyZ, kd, kw, desk } = plan;
  const group = new THREE.Group();
  const keys = map(KEYS, (definition) => makeKey(definition, plan, palette, labels));
  const z0 = keyZ(0) - kd / 2;
  const depth = keyZ(2) + kd / 2 - z0;
  const base = makeBlock(KEY_COLS * kw + 0.2, 0.08, depth + 0.16, { color: "#7a4a2a", halftone: 0.35 }, 0.05);
  base.position.set(desk.x, -0.06, z0 + depth / 2);
  group.add(base, ...map(keys, "group"));
  scaleText(group, plan.k);
  const byId = new Map(map(keys, (key) => [key.def.id, key]));
  const tick = (deltaSeconds: number) => keys.forEach(({ tick }) => tick(deltaSeconds));
  return { group, keys, byId, tick };
}

export type Keypad = ReturnType<typeof makeKeypad>;
