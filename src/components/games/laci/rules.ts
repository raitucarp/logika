import { constant, filter, find, keys, map, max, range, size, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { Scheme, TraySpecification } from "./types";
import { binAt, itemAt, numbers, unpair } from "./cabinet-codes";

/**
 * Pure arithmetic of Engkong Liong's ledger. A pair ⟨n, m⟩ (the cabinet drawer
 * in row n, column m) gets the zig-zag code g(n, m) = (n+m+1)(n+m)/2 + n: the
 * triangular number of its short diagonal plus n steps down to the left.
 * A fraction p/q in lowest terms is the pair ⟨p, q − 1⟩, strings of 0s and
 * 1s go by length and then dictionary order, and triples are wrapped
 * twice: g(g(n, m), k).
 */


/** Two fractions name the same number. */
export const sameNumber = (x: string, y: string) => {
  const [numerator, denominator] = numbers(x);
  const [otherNumerator, otherDenominator] = numbers(y);
  return denominator > 0 && otherDenominator > 0 && numerator * otherDenominator === denominator * otherNumerator;
};

const listBinaryStrings = (length: number) => {
  const writeBinaryString = (index: number) => (length === 0 ? "_" : index.toString(2).padStart(length, "0"));
  return map(range(2 ** length), writeBinaryString);
};

/** Cells of the tray, row by row (ids are items of the tray's kind). */
export function trayRows(tray: TraySpecification): string[][] {
  const { kind, rows, columns } = tray;
  const whenBinerRows = () => map(range(rows), listBinaryStrings);
  const whenPecahanRows = () => {
    const listRowFractions = (row: number) => {
      const writeFraction = (index: number) => `${row}/${index + 1}`;
      return map(range(columns), writeFraction);
    };
    return map(range(rows), listRowFractions);
  };
  const whenPasangan = () => {
    const listRowPairs = (row: number) => {
      const writePair = (index: number) => `${row},${index}`;
      return map(range(columns), writePair);
    };
    return map(range(rows), listRowPairs);
  };
  return match(kind)
    .with("biner", whenBinerRows)
    .with("pecahan", whenPecahanRows)
    .with("pasangan", whenPasangan)
    .exhaustive();
}

/**
 * The tray cells a decode order accepts, one list per click: a code of a
 * pair or a string is one click, a fraction accepts any equal fraction, a
 * triple is unwrapped twice (⟨a, k⟩, then the pair coded a).
 */
export function answerSteps(scheme: Scheme, code: number, cells: string[]): string[][] {
  const [innerCode, thirdNumber] = unpair(code);
  const whenPecahanAnswer = () => {
    const item = itemAt("pecahan", code);
    const isEqualFraction = (cell: string) => !!item && sameNumber(cell, item);
    return [filter(cells, isEqualFraction)];
  };
  const whenBinerAnswer = () => [[binAt(code)]];
  const whenTripelAnswer = () => [[`${innerCode},${thirdNumber}`], [unpair(innerCode).join(",")]];
  const whenPairAnswer = () => [[`${innerCode},${thirdNumber}`]];
  return match(scheme)
    .with("pecahan", whenPecahanAnswer)
    .with("biner", whenBinerAnswer)
    .with("tripel", whenTripelAnswer)
    .with("bebas", "zigzag", whenPairAnswer)
    .exhaustive();
}

/** Empty drawers below the highest filled one. */
export function gapsOf(placed: Record<number, string[]>) {
  const isSizeAboveZero = (key: string) => size(placed[toNumber(key)]) > 0;
  const used = filter(keys(placed), isSizeAboveZero);
  const top = max(map(used, toNumber));
  return top === undefined ? 0 : top + 1 - used.length;
}

/** The drawer where an item was put by hand (free placement), or null. */
export const drawerOf = (placed: Record<number, string[]>, id: string) => {
  const holdsItem = (key: string) => (placed[toNumber(key)] ?? []).includes(id);
  const drawerKey = find(keys(placed), holdsItem);
  return drawerKey === undefined ? null : toNumber(drawerKey);
};

interface BlemishOfInput {
  readonly mistakes: number;
  readonly slow: number;
  readonly gaps: number;
  readonly extra: number;
}

/** Blemishes: each mistake counts twice, each slow order, gap and extra send once. */
export const blemishOf = ({ mistakes, slow, gaps, extra }: BlemishOfInput) => 2 * mistakes + slow + gaps + extra;

export const starsFor = (blemish: number): 1 | 2 | 3 =>
  match(blemish)
    .returnType<1 | 2 | 3>()
    .when(constant(blemish === 0), constant(3))
    .when(constant(blemish <= 3), constant(2))
    .otherwise(constant(1));
