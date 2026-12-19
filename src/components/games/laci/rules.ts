import { filter, find, keys, map, max, range, size, split, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { Scheme, TraySpec } from "./types";

/**
 * Pure arithmetic of Engkong Liong's ledger. A pair ⟨n, m⟩ (the cabinet drawer
 * in row n, column m) gets the zig-zag code g(n, m) = (n+m+1)(n+m)/2 + n: the
 * triangular number of its short diagonal plus n steps down to the left.
 * A fraction p/q in lowest terms is the pair ⟨p, q − 1⟩, strings of 0s and
 * 1s go by length and then dictionary order, and triples are wrapped
 * twice: g(g(n, m), k).
 */

/** The k-th triangular number: 0 + 1 + … + k. */
export const tri = (k: number) => (k * (k + 1)) / 2;

/** The zig-zag code g(n, m). */
export const pairCode = (n: number, m: number) => tri(n + m) + n;

/** The short diagonal of a code: the largest s with tri(s) ≤ c. */
export const diagonalOf = (c: number) => Math.floor((Math.sqrt(8 * c + 1) - 1) / 2);

/** Decoding: the pair whose code is c. */
export function unpair(c: number): [number, number] {
  const diagonal = diagonalOf(c);
  const n = c - tri(diagonal);
  return [n, diagonal - n];
}

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Lowest terms of p/q (q > 0). */
export function lowest(p: number, q: number): [number, number] {
  const d = gcd(p, q) || 1;
  return [p / d, q / d];
}

/** Numbers inside an item id: "1,2" → [1, 2], "2/4" → [2, 4], "1,0,1" → [1, 0, 1]. */
export const nums = (id: string) => map(split(id, /[,/]/), toNumber);

/** Bits of a string id ("_" is the empty string). */
export const bitsOf = (id: string) => (id === "_" ? "" : id);

/** Strings of 0s and 1s by length, then in dictionary order: 2^len − 1 + value. */
export const binCode = (bits: string) => 2 ** bits.length - 1 + (bits.length > 0 ? parseInt(bits, 2) : 0);

/** The string id stored in drawer c under the length-then-dictionary rule. */
export function binAt(c: number) {
  const length = Math.floor(Math.log2(c + 1));
  const v = c - (2 ** length - 1);
  return length === 0 ? "_" : v.toString(2).padStart(length, "0");
}

/** The drawer an item belongs in under the scheme's rule (null: no drawer, e.g. a fraction over 0). */
export function codeOf(scheme: Scheme, id: string): number | null {
  const [a, b, c] = nums(id);
  return match(scheme)
    .with("bebas", "zigzag", () => pairCode(a, b))
    .with("pecahan", () => {
      if (!(b > 0)) return null;
      const [p, q] = lowest(a, b);
      return pairCode(p, q - 1);
    })
    .with("biner", () => binCode(bitsOf(id)))
    .with("tripel", () => pairCode(pairCode(a, b), c))
    .exhaustive();
}

/** The item a drawer holds under the scheme's rule (null: a drawer the rule never uses). */
export function itemAt(scheme: Scheme, c: number): string | null {
  const [n, m] = unpair(c);
  return match(scheme)
    .with("bebas", "zigzag", () => `${n},${m}`)
    .with("pecahan", () => (gcd(n, m + 1) === 1 ? `${n}/${m + 1}` : null))
    .with("biner", () => binAt(c))
    .with("tripel", () => `${unpair(n).join(",")},${m}`)
    .exhaustive();
}

/** Two fractions name the same number. */
export const sameNumber = (x: string, y: string) => {
  const [p, q] = nums(x);
  const [r, s] = nums(y);
  return q > 0 && s > 0 && p * s === q * r;
};

/** Cells of the tray, row by row (ids are items of the tray's kind). */
export function trayRows(tray: TraySpec): string[][] {
  const { kind, rows, cols } = tray;
  return match(kind)
    .with("biner", () => map(range(rows), (length) => map(range(2 ** length), (v) => (length === 0 ? "_" : v.toString(2).padStart(length, "0")))))
    .with("pecahan", () => map(range(rows), (p) => map(range(cols), (q) => `${p}/${q + 1}`)))
    .with("pasangan", () => map(range(rows), (n) => map(range(cols), (m) => `${n},${m}`)))
    .exhaustive();
}

/**
 * The tray cells a decode order accepts, one list per click: a code of a
 * pair or a string is one click, a fraction accepts any equal fraction, a
 * triple is unwrapped twice (⟨a, k⟩, then the pair coded a).
 */
export function answerSteps(scheme: Scheme, c: number, cells: string[]): string[][] {
  const [a, k] = unpair(c);
  return match(scheme)
    .with("pecahan", () => {
      const item = itemAt("pecahan", c);
      return [item ? filter(cells, (cell) => sameNumber(cell, item)) : []];
    })
    .with("biner", () => [[binAt(c)]])
    .with("tripel", () => [[`${a},${k}`], [unpair(a).join(",")]])
    .with("bebas", "zigzag", () => [[`${a},${k}`]])
    .exhaustive();
}

/** Empty drawers below the highest filled one. */
export function gapsOf(placed: Record<number, string[]>) {
  const used = filter(keys(placed), (key) => size(placed[toNumber(key)]) > 0);
  const top = max(map(used, toNumber));
  return top === undefined ? 0 : top + 1 - used.length;
}

/** The drawer where an item was put by hand (free placement), or null. */
export const drawerOf = (placed: Record<number, string[]>, id: string) => {
  const k = find(keys(placed), (key) => (placed[toNumber(key)] ?? []).includes(id));
  return k === undefined ? null : toNumber(k);
};

/** Blemishes: each mistake counts twice, each slow order, gap and extra send once. */
export const blemishOf = ({ mistakes, slow, gaps, extra }: { readonly mistakes: number; readonly slow: number; readonly gaps: number; readonly extra: number }) => 2 * mistakes + slow + gaps + extra;

export const starsFor = (blemish: number): 1 | 2 | 3 => match(blemish)
  .returnType<1 | 2 | 3>()
  .when(() => blemish === 0, () => 3)
  .when(() => blemish <= 3, () => 2)
  .otherwise(() => 1);
