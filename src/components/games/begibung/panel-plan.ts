import { flatMap, map, max, min, sum } from "lodash-es";
import { match } from "ts-pattern";
import { SIZE, SY, SZ } from "./plan";

/**
 * Where the panel pieces lie, in front of the rows: the rule cards (endless
 * steps), the keypad (endless steps) and the buttons. Pieces are flat
 * blocks with their text floating just above; a line of pieces wraps when
 * it grows wider than `maxW`. Lines go from the back (screen top) forward.
 */

export type ButtonId = "count" | "flip" | "chain" | "uneven" | "serve";
export type KeyId = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "minus" | "back" | "a" | "b" | "disp";

export interface PanelDims {
  readonly cards: { readonly w: number; readonly hasTwo: boolean }[];
  readonly keypad: { readonly digitW: number; readonly actionW: number; readonly dispW: number } | null;
  readonly buttons: { readonly id: ButtonId; readonly w: number }[];
}

export interface Piece<Id> {
  readonly id: Id;
  readonly x: number;
  readonly z: number;
  readonly w: number;
  readonly d: number;
}

const GAP = 0.18;
const TOP_Y = 0.14;

/** Keypad grids: [key, columns spanned] per line (wide: two lines of 9 units; tall: three of 6). */
const WIDE: [KeyId, number][][] = [
  [["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["disp", 2]],
  [["8", 1], ["9", 1], ["0", 1], ["minus", 1], ["back", 1], ["a", 2], ["b", 2]],
];
const TALL: [KeyId, number][][] = [
  [["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["back", 1]],
  [["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["minus", 1]],
  [["disp", 2], ["a", 2], ["b", 2]],
];

/** Splits widths into lines no wider than maxW (each line keeps at least one piece). */
function wrap<T extends { w: number }>(items: T[], maxW: number): T[][] {
  return items.reduce<T[][]>((lines, item) => {
    const current = lines[lines.length - 1];
    const width = current ? sum(map(current, "w")) + GAP * current.length + item.w : 0;
    return current && width <= maxW ? [...lines.slice(0, -1), [...current, item]] : [...lines, [item]];
  }, []);
}

export function planPanel(panelDims: PanelDims, k: number, isTall: boolean, top: number, maxW: number) {
  const { keypad } = panelDims;
  const lh = SIZE.card * k;
  const cardD = (hasTwo: boolean) => ((hasTwo ? lh + SIZE.sub * k + 0.1 : lh) + 0.2) / SZ;
  const keyLh = SIZE.key * k;
  const kd = (keyLh + 0.18) / SZ;
  const kw = keypad
    ? Math.max(0.66, keypad.digitW * k + 0.22, (keypad.actionW * k + 0.3) / 2, (keypad.dispW * k + 0.3) / 2)
    : 0;
  const cards = map(panelDims.cards, ({ w, hasTwo }, index) => ({ id: index, w: w * k + 0.45, d: cardD(hasTwo) }));
  const buttons = map(panelDims.buttons, ({ id, w }) => ({ id, w: Math.max(1.2, w * k + 0.45), d: (SIZE.button * k + 0.2) / SZ }));
  const grid = match(keypad).when(() => keypad, () => isTall ? TALL : WIDE).otherwise(() => []);
  type Raw = { readonly id: number | string; readonly w: number; readonly d: number };
  const keyLines: Raw[][] = map(grid, (line) => map(line, ([id, span]) => ({ id, w: span * kw + (span - 1) * 0.08, d: kd })));
  const lines: Raw[][] = [...wrap<Raw>(cards, maxW), ...keyLines, ...wrap<Raw>(buttons, maxW)];
  const placed = lines.reduce<{ at: number; out: Piece<number | string>[][] }>(
    (acc, line) => {
      const d = max(map(line, "d")) ?? 0.6;
      const z = (SY * TOP_Y - acc.at) / SZ + d / 2;
      const gaps = keyLines.includes(line) ? 0.08 : GAP;
      const total = sum(map(line, "w")) + gaps * (line.length - 1);
      const xs = line.reduce<number[]>((xx, { w }, j) => [...xx, j === 0 ? -total / 2 + w / 2 : xx[j - 1] + line[j - 1].w / 2 + gaps + w / 2], []);
      const out = map(line, ({ id, w, d }, index) => ({ id, x: xs[index], z, w, d }));
      return { at: -SZ * (z + d / 2) - GAP, out: [...acc.out, out] };
    },
    { at: top, out: [] }
  );
  const all = flatMap(placed.out);
  const pick = <Id>(ids: (number | string)[]) => all.filter(({ id }) => ids.includes(id)) as Piece<Id>[];
  return {
    cards: pick<number>(map(cards, "id")),
    keys: pick<KeyId>(flatMap(keyLines, (keyLine) => map(keyLine, "id"))),
    buttons: pick<ButtonId>(map(buttons, "id")),
    kw,
    bottom: all.length > 0 ? placed.at + GAP : top,
    x0: min(map(all, ({ x, w }) => x - w / 2)) ?? 0,
    x1: max(map(all, ({ x, w }) => x + w / 2)) ?? 0,
  };
}

export type PanelPlan = ReturnType<typeof planPanel>;
