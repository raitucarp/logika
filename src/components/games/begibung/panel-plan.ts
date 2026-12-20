import { constant, flatMap, map, max, min, sum } from "lodash-es";
import { match } from "ts-pattern";
import { SIZE, screenY, otherSize } from "./plan";
import type { CreateCardInput } from "./panel-plan-types";
import { KeyId, TALL, WIDE } from "./panel-plan-rows";

interface CreateButtonInput {
  id: ButtonId;
  width: number;
}

interface Accumulator {
  at: number;
  out: Piece<string | number>[][];
}

/**
 * Where the panel pieces lie, in front of the rows: the rule cards (endless
 * steps), the keypad (endless steps) and the buttons. Pieces are flat
 * blocks with their text floating just above; a line of pieces wraps when
 * it grows wider than `maxW`. Lines go from the back (screen top) forward.
 */

export type ButtonId = "count" | "flip" | "chain" | "uneven" | "serve";

export interface PanelDimensions {
  readonly cards: { readonly width: number; readonly hasTwo: boolean }[];
  readonly keypad: { readonly digitWidth: number; readonly actionWidth: number; readonly displayWidth: number } | null;
  readonly buttons: { readonly id: ButtonId; readonly width: number }[];
}

export interface Piece<Id> {
  readonly id: Id;
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
}

const GAP = 0.18;
const TOP_Y = 0.14;

/** Splits widths into lines no wider than maxW (each line keeps at least one piece). */
function wrap<Value extends { width: number }>(items: Value[], maxWidth: number): Value[][] {
  const wrapIntoLines = (lines: Value[][], item: Value) => {
    const current = lines[lines.length - 1];
    const width = current ? sum(map(current, "width")) + GAP * current.length + item.width : 0;
    return current && width <= maxWidth ? [...lines.slice(0, -1), [...current, item]] : [...lines, [item]];
  };
  return items.reduce<Value[][]>(wrapIntoLines, []);
}

const otherwiseGrid = () => [];
const readLeftEdge = ({ x, width }: Piece<string | number>) => x - width / 2;
const readRightEdge = ({ x, width }: Piece<string | number>) => x + width / 2;

export function planPanel(
  panelDimensions: PanelDimensions,
  textScale: number,
  isTall: boolean,
  top: number,
  maxWidth: number
) {
  const { keypad } = panelDimensions;
  const lineHeight = SIZE.card * textScale;
  const cardDepth = (hasTwo: boolean) =>
    ((hasTwo ? lineHeight + SIZE.sub * textScale + 0.1 : lineHeight) + 0.2) / otherSize;
  const keyLineHeight = SIZE.key * textScale;
  const keyDepth = (keyLineHeight + 0.18) / otherSize;
  const keyWidth = keypad
    ? Math.max(
        0.66,
        keypad.digitWidth * textScale + 0.22,
        (keypad.actionWidth * textScale + 0.3) / 2,
        (keypad.displayWidth * textScale + 0.3) / 2
      )
    : 0;
  const createCard = ({ width, hasTwo }: CreateCardInput, index: number) => ({
    id: index,
    width: width * textScale + 0.45,
    depth: cardDepth(hasTwo),
  });
  const cards = map(panelDimensions.cards, createCard);
  const createButton = ({ id, width }: CreateButtonInput) => ({
    id,
    width: Math.max(1.2, width * textScale + 0.45),
    depth: (SIZE.button * textScale + 0.2) / otherSize,
  });
  const buttons = map(panelDimensions.buttons, createButton);
  const whenHasKeypad = () => (isTall ? TALL : WIDE);
  const grid = match(keypad).when(constant(keypad), whenHasKeypad).otherwise(otherwiseGrid);
  type Raw = { readonly id: number | string; readonly width: number; readonly depth: number };
  const createKeyLine = (line: [KeyId, number][]) => {
    const measureKeySpan = ([id, span]: [KeyId, number]) => ({
      id,
      width: span * keyWidth + (span - 1) * 0.08,
      depth: keyDepth,
    });
    return map(line, measureKeySpan);
  };
  const keyLines: Raw[][] = map(grid, createKeyLine);
  const lines: Raw[][] = [...wrap<Raw>(cards, maxWidth), ...keyLines, ...wrap<Raw>(buttons, maxWidth)];
  const stackPanelLine = (accumulator: Accumulator, line: Raw[]) => {
    const lineDepth = max(map(line, "depth")) ?? 0.6;
    const z = (screenY * TOP_Y - accumulator.at) / otherSize + lineDepth / 2;
    const gaps = keyLines.includes(line) ? 0.08 : GAP;
    const total = sum(map(line, "width")) + gaps * (line.length - 1);
    const accumulateLineCenters = (centers: number[], { width }: Raw, index: number) => [
      ...centers,
      index === 0 ? -total / 2 + width / 2 : centers[index - 1] + line[index - 1].width / 2 + gaps + width / 2,
    ];
    const xValues = line.reduce<number[]>(accumulateLineCenters, []);
    const placeLinePiece = ({ id, width, depth }: Raw, index: number) => ({ id, x: xValues[index], z, width, depth });
    const out = map(line, placeLinePiece);
    return { at: -otherSize * (z + lineDepth / 2) - GAP, out: [...accumulator.out, out] };
  };
  const placed = lines.reduce<{ at: number; out: Piece<number | string>[][] }>(stackPanelLine, { at: top, out: [] });
  const all = flatMap(placed.out);
  const pick = <Id>(ids: (number | string)[]) => {
    const isInIds = ({ id }: Piece<string | number>) => ids.includes(id);
    return all.filter(isInIds) as Piece<Id>[];
  };
  const readKeyIds = (keyLine: Raw[]) => map(keyLine, "id");
  return {
    cards: pick<number>(map(cards, "id")),
    keys: pick<KeyId>(flatMap(keyLines, readKeyIds)),
    buttons: pick<ButtonId>(map(buttons, "id")),
    kw: keyWidth,
    bottom: all.length > 0 ? placed.at + GAP : top,
    x0: min(map(all, readLeftEdge)) ?? 0,
    x1: max(map(all, readRightEdge)) ?? 0,
  };
}

export type PanelPlan = ReturnType<typeof planPanel>;
