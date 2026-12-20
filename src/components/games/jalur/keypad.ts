import * as THREE from "three";
import { constant, map } from "lodash-es";
import { match } from "ts-pattern";
import { makeBlock, pickable } from "../engine";
import type { GamePalette } from "../engine";
import { type Plan } from "./plan";
import { KEY_COLUMNS, SIZE } from "./plan-sizes";
import { hitBox, label, scaleText } from "./sprites";
import type { Labels } from "./types";

type Index = 0 | 1 | 5 | 2 | 7 | 3 | 4 | 6 | 8 | 9;

interface CreateKeyEntryResult {
  definition: KeyDefinition;
  group: THREE.Group;
  setEnabled: (isOn: boolean) => void;
  setHot: (isOn: boolean) => boolean;
  press: () => number;
  tick: (deltaSeconds: number) => void;
}

/**
 * The keypad in front of Sari's board: a row of helper keys (halve, divide
 * by three, add one, "empty seat") with the page keys of the jalur (tall
 * canvases), and two rows of digits with a comma, delete and confirm.
 * Digits answer "which seat?", "suku,urutan" answers "who sits there?",
 * and the helpers do the halving work on the board.
 */

export type KeyId = "half" | "third" | "plus" | "empty" | "prev" | "next" | "comma" | "back" | "ok" | `${number}`;

export interface KeyDefinition {
  readonly id: KeyId;
  readonly row: number;
  readonly column: number;
  readonly span: number;
}

const createDigit = (digit: string, index: Index) => ({
  id: digit as KeyId,
  row: 1 + Math.floor(index / 5),
  column: index % 5,
  span: 1,
});

const DIGITS: KeyDefinition[] = map(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"], createDigit);

export const KEYS: KeyDefinition[] = [
  { id: "half", row: 0, column: 0, span: 1 },
  { id: "third", row: 0, column: 1, span: 1 },
  { id: "plus", row: 0, column: 2, span: 1 },
  { id: "empty", row: 0, column: 3, span: 2 },
  { id: "prev", row: 0, column: 5, span: 1 },
  { id: "next", row: 0, column: 6, span: 1 },
  ...DIGITS,
  { id: "comma", row: 1, column: 5, span: 1 },
  { id: "back", row: 1, column: 6, span: 1 },
  { id: "ok", row: 2, column: 5, span: 2 },
];

export function keyText(labels: Labels, id: KeyId): string {
  const { keyHalf, keyThird, keyPlus, keyEmpty, pagePrevious, pageNext, keyComma, keyBack, keyOk } = labels;
  const words: Record<string, string> = {
    half: keyHalf,
    third: keyThird,
    plus: keyPlus,
    empty: keyEmpty,
    prev: pagePrevious,
    next: pageNext,
    comma: keyComma,
    back: keyBack,
    ok: keyOk,
  };
  return words[id] ?? id;
}

function makeKey(definition: KeyDefinition, plan: Plan, palette: GamePalette, labels: Labels) {
  const { gold, nila, sage, paperDeep, paper, inkSoft } = palette;
  const { keyX, keyZ, keyWidth, keyDepth } = plan;
  const { id, column, span, row } = definition;
  const group = pickable(new THREE.Group(), { key: id });
  group.position.set(keyX(column, span), 0, keyZ(row));
  const isPage = id === "prev" || id === "next";
  const color = match(isPage)
    .when(constant(isPage), constant(gold))
    .when(constant(row === 0), constant(nila))
    .when(constant(id === "ok"), constant(sage))
    .otherwise(constant(paperDeep));
  const ink = row === 0 || id === "ok" ? paper : palette.ink;
  const cap = makeBlock(span * keyWidth - 0.08, 0.14, keyDepth - 0.08, { color, halftone: 0.3 }, 0.05);
  const text = label(keyText(labels, id), { color: ink, size: SIZE.key });
  text.position.y = 0.2;
  group.add(cap, text, hitBox(span * keyWidth, 0.5, keyDepth));
  const life = { press: 9, isHot: false };
  return {
    definition,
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
  const { keyZ, keyDepth, keyWidth, desk } = plan;
  const group = new THREE.Group();
  const createKey = (definition: KeyDefinition) => makeKey(definition, plan, palette, labels);
  const keys = map(KEYS, createKey);
  const z0 = keyZ(0) - keyDepth / 2;
  const depth = keyZ(2) + keyDepth / 2 - z0;
  const base = makeBlock(KEY_COLUMNS * keyWidth + 0.2, 0.08, depth + 0.16, { color: "#7a4a2a", halftone: 0.35 }, 0.05);
  base.position.set(desk.x, -0.06, z0 + depth / 2);
  group.add(base, ...map(keys, "group"));
  scaleText(group, plan.textScale);
  const createKeyEntry = (key: Key): [KeyId, CreateKeyEntryResult] => [key.definition.id, key];
  const byId = new Map(map(keys, createKeyEntry));
  const tick = (deltaSeconds: number) => {
    const tickKey = ({ tick }: Key) => tick(deltaSeconds);
    return keys.forEach(tickKey);
  };
  return { group, keys, byId, tick };
}

export type Keypad = ReturnType<typeof makeKeypad>;
